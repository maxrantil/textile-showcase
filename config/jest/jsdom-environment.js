// ABOUTME: Jest DOM test environment on the project's own jsdom (29+) instead of jest-environment-jsdom's pinned jsdom 26
// jest-environment-jsdom 30.5.2 pins jsdom ^26, whose parse5 7 is affected by GHSA-wp8c-jm64-5g84 (Issue #542)

/* eslint-disable @typescript-eslint/no-require-imports */
const JSDOMEnvironment = require('@jest/environment-jsdom-abstract').default
const jsdom = require('jsdom')

class ProjectJSDOMEnvironment extends JSDOMEnvironment {
  constructor(config, context) {
    super(config, context, jsdom)
  }
}

module.exports = ProjectJSDOMEnvironment
module.exports.TestEnvironment = ProjectJSDOMEnvironment
