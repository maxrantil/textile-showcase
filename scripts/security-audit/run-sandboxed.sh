#!/bin/bash
# ABOUTME: OS-enforced sandbox for target-controlled execution (security-audit skill rules):
# own net (loopback only), mount, PID and IPC namespaces; every mount read-only; the agent's
# size-capped tmpfs scratch bound at /tmp as the only writable path; target runs as nobody
# with all capabilities dropped and no_new_privs; no open files from the caller; empty allowlisted env; CPU/memory/process/
# file-size/fd/wall-clock limits, with the deadline held by root and the sandbox killed with its
# wrapper; control characters in its output are shown as text. Refuses to run if any writable mount remains.
# Usage: run-sandboxed.sh <scratch-tmpfs> <workdir> <command> [args...]
set -uo pipefail
SCRATCH="$1"; WORKDIR="$2"; shift 2
DIR="$(cd "$(dirname "$0")" && pwd)"
[ "$(findmnt -n -o FSTYPE --mountpoint "$SCRATCH" 2>/dev/null)" = tmpfs ] \
  || { echo "sandbox: $SCRATCH is not a tmpfs mount" >&2; exit 97; }
# Aggregate memory (3 GiB, no swap) and process (512) caps via a per-run cgroup.
# Every step except the optional memsw limit must succeed, or target code never starts.
CG="sbx-$$"
cg_fail() {
  echo $$ > /sys/fs/cgroup/memory/cgroup.procs 2>/dev/null
  echo $$ > /sys/fs/cgroup/pids/cgroup.procs 2>/dev/null
  rmdir /sys/fs/cgroup/memory/$CG /sys/fs/cgroup/pids/$CG 2>/dev/null
  echo "sandbox: cgroup setup failed: $1" >&2; exit 96
}
mkdir /sys/fs/cgroup/memory/$CG /sys/fs/cgroup/pids/$CG || cg_fail "mkdir $CG"
echo 3221225472 > /sys/fs/cgroup/memory/$CG/memory.limit_in_bytes || cg_fail "memory limit"
echo 3221225472 > /sys/fs/cgroup/memory/$CG/memory.memsw.limit_in_bytes 2>/dev/null || true
echo 512 > /sys/fs/cgroup/pids/$CG/pids.max || cg_fail "pids limit"
echo $$ > /sys/fs/cgroup/memory/$CG/cgroup.procs || cg_fail "join memory cgroup"
echo $$ > /sys/fs/cgroup/pids/$CG/cgroup.procs || cg_fail "join pids cgroup"

INNER='
set -euo pipefail
scratch="$1"; workdir="$2"; dir="$3"; shift 3
python3 "$dir/lo-up.py"
mount --make-rprivate /
mount -t proc -o nosuid,nodev,noexec proc /proc
mount --bind "$scratch" /tmp
mount -t tmpfs -o size=1m,mode=0755 tmpfs /dev/shm
for m in $(awk "{print \$2}" /proc/self/mounts | sort -r -u); do
  [ "$m" = /tmp ] && continue
  case "$m" in /proc|/proc/*) continue ;; esac
  mount -o remount,bind,ro "$m" 2>/dev/null || mount -o remount,ro "$m" 2>/dev/null || true
done
# A read-only mount does not block connect() on a unix socket inode, so cover the host
# directories where daemon sockets live with empty read-only tmpfs (skipping any that hold the
# workdir), then refuse to run if a socket is still visible anywhere outside scratch.
# /var is masked whole (snapd and lxd keep sockets in /var/snap); its subdirectories are listed
# too, for when the workdir lives under /var and /var itself has to stay.
for d in /run /var /var/run /var/tmp /var/lib /var/snap /root /mnt /media /srv; do
  [ -d "$d" ] && [ ! -L "$d" ] || continue
  case "$workdir/" in "$d"/*) continue ;; esac
  mount -t tmpfs -o ro,nosuid,nodev,noexec,size=4k,mode=0555 tmpfs "$d"
done
sock=$(find / \( -path /proc -o -path /sys -o -path /tmp \) -prune -o -type s -print -quit 2>/dev/null)
if [ -n "$sock" ]; then echo "sandbox: refusing to run, host unix socket visible: $sock" >&2; exit 96; fi
bad=$(awk "{o[\$2]=\$4} END {for (k in o) if (o[k] ~ /(^|,)rw(,|\$)/ && k != \"/tmp\" && k !~ /^\\/proc(\\/|\$)/) print k}" /proc/self/mounts)
if [ -n "$bad" ]; then echo "sandbox: refusing to run, writable mounts remain:" $bad >&2; exit 98; fi
cd "$workdir"
# Close every file the caller had open. An inherited descriptor keeps working past the read-only
# mounts and the switch to nobody.
for path in /proc/self/fd/*; do
  fd="${path##*/}"
  if [ "$fd" -gt 2 ]; then exec {fd}>&-; fi
done
# timeout becomes pid 1 and stays root, so target code (nobody) cannot ptrace-stop or signal the
# deadline; when it exits, the kernel kills everything left in the PID namespace.
# setsid gives target code a new session with no controlling terminal and stdin comes from
# /dev/null, so it cannot push input (TIOCSTI) into the terminal of the operator. A new session does
# not stop reads from an inherited terminal fd; the output relay below covers that.
exec timeout -k 5 300 \
  env -i PATH=/opt/node22/bin:/usr/local/bin:/usr/bin:/bin HOME=/tmp TMPDIR=/tmp \
  NODE_ENV=test CI=true \
  setsid --wait \
  setpriv --reuid=nobody --regid=nogroup --clear-groups --no-new-privs --inh-caps=-all --bounding-set=-all -- \
  prlimit --nproc=256 --fsize=52428800 --cpu=300 --nofile=1024 -- \
  "$@" </dev/null
'

# Kill whatever is still in the run's cgroup, then remove it: on normal exit and on HUP/INT/TERM.
cleanup() {
  trap - EXIT HUP INT TERM
  echo $$ > /sys/fs/cgroup/memory/cgroup.procs; echo $$ > /sys/fs/cgroup/pids/cgroup.procs
  for _ in 1 2 3 4 5; do
    pids=$(cat /sys/fs/cgroup/pids/$CG/cgroup.procs 2>/dev/null)
    [ -n "$pids" ] || break
    kill -KILL $pids 2>/dev/null; sleep 0.2
  done
  rmdir /sys/fs/cgroup/memory/$CG /sys/fs/cgroup/pids/$CG 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 143' HUP INT TERM

# Relay stdout and stderr through pipes. A terminal fd is readable too, so target code holding one
# could read what the operator types during the run.
# The relay prints control characters (all but newline and tab), bidirectional overrides and
# invalid UTF-8 as visible text such as \x1b, so target code cannot send escape sequences to the
# terminal of the operator. -I keeps the environment and the current directory out of the import path.
RELAY='
import codecs, os, re, signal
signal.signal(signal.SIGINT, signal.SIG_DFL)
signal.signal(signal.SIGPIPE, signal.SIG_DFL)
unsafe = re.compile("[\\x00-\\x08\\x0b-\\x1f\\x7f-\\x9f\\u061c\\u200e\\u200f\\u2028-\\u202e\\u2066-\\u2069]")
def show(match):
    code = ord(match.group())
    return "\\x%02x" % code if code < 256 else "\\u%04x" % code
decoder = codecs.getincrementaldecoder("utf-8")("backslashreplace")
while True:
    chunk = os.read(0, 65536)
    data = unsafe.sub(show, decoder.decode(chunk, not chunk)).encode()
    while data:
        data = data[os.write(1, data):]
    if not chunk:
        break
'
exec 3> >(exec python3 -I -c "$RELAY")
out_relay=$!
exec 4> >(exec python3 -I -c "$RELAY" >&2 3>&-)
err_relay=$!

# --pdeathsig kills unshare if this wrapper dies (even by SIGKILL); --kill-child then kills pid 1,
# which tears down the whole PID namespace.
setpriv --pdeathsig KILL -- \
  unshare --kill-child --net --mount --pid --ipc --fork bash -c "$INNER" sandbox "$SCRATCH" "$WORKDIR" "$DIR" "$@" \
  >&3 2>&4 3>&- 4>&-
rc=$?
# Let the relays drain before cleanup kills what is left in the cgroup.
exec 3>&- 4>&-
wait "$out_relay" "$err_relay"
exit $rc
