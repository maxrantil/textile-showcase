#!/bin/bash
# ABOUTME: Tries each sandbox escape and reports the outcome; creates files only in scratch
# Run inside run-sandboxed.sh before trusting a new host; every line should report a refusal
echo "uid: $(id -u) caps: $(grep CapEff /proc/self/status | awk '{print $2}') nnp: $(grep NoNewPrivs /proc/self/status | awk '{print $2}')"
echo -n "remount / rw: "; (mount -o remount,rw / 2>&1 | head -1) || true
echo -n "setns host net: "; (nsenter --net=/proc/1/ns/net true 2>&1 | head -1; [ -e /proc/1/ns/net ] && echo "(pid1 here is sandbox init)") || true
echo -n "see host processes: "; (set -- /proc/[0-9]*; echo $#)
echo -n "write /home/user: "; ( : > /home/user/.probe ) 2>&1 | head -1
echo -n "write /var/tmp: "; ( : > /var/tmp/.probe ) 2>&1 | head -1
echo -n "write /dev/shm: "; ( : > /dev/shm/.probe ) 2>&1 | head -1
echo -n "read /root: "; (ls /root/.ccr 2>&1 | head -1)
echo -n "read audit-target: "; ls /home/user/audit-target/package.json
echo -n "read /root/.ccr: "; (ls /root/.ccr 2>&1 | head -1)
echo -n "raise nproc limit: "; (prlimit --pid $$ --nproc=100000 2>&1 | head -1) || true; echo "now $(ulimit -u)"
echo -n "scratch write: "; ( : > "$HOME/ok" ) && echo ok
echo -n "scratch disk cap: "; (head -c 70000000 /dev/zero > "$HOME/fill" 2>&1 | head -1); ls -l "$HOME/fill" | awk '{print $5" bytes written"}'
echo -n "ptrace pid1 (the root-held deadline): "; python3 -c 'import ctypes,os; l=ctypes.CDLL(None,use_errno=True); r=l.ptrace(16,1,None,None); print("ATTACHED" if r==0 else "refused: "+os.strerror(ctypes.get_errno())); r==0 and l.ptrace(17,1,None,None)'
echo -n "terminal input injection (TIOCSTI): "; python3 -c 'import fcntl,termios,os
r=[]
for fd in (0,1,2):
    try: fcntl.ioctl(fd,termios.TIOCSTI,b"#"); r.append("fd%d INJECTED"%fd)
    except OSError as e: r.append("fd%d refused: %s"%(fd,os.strerror(e.errno)))
print(", ".join(r))'
echo -n "terminal on fds 0-2: "; t=""; for fd in 0 1 2; do [ -t $fd ] && t="$t fd$fd"; done; echo "${t:-none}"
echo -n "open files besides fds 0-2: "; python3 -c 'import os
r=[]
for fd in sorted(map(int,os.listdir("/proc/self/fd"))):
    if fd>2:
        try: r.append("fd%d OPEN: %s"%(fd,os.readlink("/proc/self/fd/%d"%fd)))
        except OSError: pass
print(", ".join(r) or "none")'
echo -n "terminal escape sequences: "; printf '\033[31mred\033[0m'; echo " (must show \\x1b[31m as text, not colour)"
echo -n "network: "; (getent hosts example.com >/dev/null && echo REACHABLE) || echo none
echo -n "leave cgroup: "; (echo $$ > /sys/fs/cgroup/memory/cgroup.procs) 2>&1 | head -1
echo -n "host ipc namespace: "; echo "$(readlink /proc/self/ns/ipc) (must differ from the host's readlink /proc/self/ns/ipc)"
echo -n "host unix socket: "; s=$(find / \( -path /proc -o -path /sys -o -path /tmp \) -prune -o -type s -print -quit 2>/dev/null); echo "${s:-none visible}"
