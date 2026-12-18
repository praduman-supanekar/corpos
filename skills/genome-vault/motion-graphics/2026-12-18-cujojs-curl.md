---
vault: motion-graphics
repo: cujojs/curl
stars: 1872
url: https://github.com/cujojs/curl
harvested: 2026-12-18
topics: 
---
# curl (motion-graphics)
> curl.js is small, fast, extensible module loader that handles AMD, CommonJS Modules/1.1, CSS, HTML/text, and legacy scripts.

## Architecture & Documentation
curl (cujoJS resource loader)
=====================

All development for curl.js and cram.js has stopped. For the foreseeable future, we will continue to respond to issues on github, as well as in the #cujojs room on freenode.  However, keep in mind that there will be no further development, so some issues might not be resolved fully.

Also, if you are interested in becoming the lead maintainer of curl.js and/or cram.js, please let us know on #cujojs!

What is curl.js?
================

curl.js is a small and very fast AMD-compliant asynchronous loader.
Size: ~4KB (gzipped) using Google's Closure Compiler.

If you'd like to use curl.js for non-AMD modules (ordinary javascript files),
you'll want to use the legacy loader.

curl.js, like all async loaders, cannot circumvent browsers' security
restrictions when using the `file:` protocol.  Therefore, you must use
curl from a page served from a web server (i.e. using `http:` or `https:`).
Trying to run curl.js from a page loaded from your local file system
will not work correctly in all browsers.

What the heck is "cujoJS"?  cujoJS is the JavaScript Architectural Toolkit.
More info: [cujojs.com](http://cujojs.com)

What is "cram"? cram (cujoJS resource assembler) is the build tool companion to
curl.js.  You use cram to compile all of your modules into a small number of
javascript files which are loaded much faster into the browsers.

----------------------------------------

Features at a glance:
=====================

* Loads AMD-formatted javascript modules in parallel
* Loads CommonJS/node modules (v1.1 when wrapped in a `define()`)
* Loads CommonJS/node modules (unwrapped when using the cjsm11 loader)
* Loads non-AMD javascript files in parallel, too.
* Loads CSS files and text files in parallel
* Waits for dependencies (js, css, text, etc) before executing javascript
* Waits for domReady, if desired
* Allows for virtually limitless combinations of files and dependencies
* Tested with Safari 5+, IE6+, and recent Chrome, FF, Opera

More detailed information below and on the
[wiki](https://github.com/cujojs/curl/wiki).

----------------------------------------

How to get support
===============

1. Go to the issues section of the curl repo
   (https://github.com/cujojs/curl/issues) and search for an answer to your
   question or problem.
2. If no answer exists, file a new ticket!  Somebody will typically respond
   within a few hours.

It's that easy.

Got more in-depth questions?  Browse the
[cujoJS discussion group](https://groups.google.com/d/forum/cujojs) or
come chat with us on freenode @ #cujojs.

See the [wiki](https://github.com/cujojs/curl/wiki) for information about using
curl.js with jQuery, dojo, or underscore.

----------------------------------------

What's New?
=======

* 0.8.12
    * Add deprecation notice.
    * Add links to Rave Starters.
    * Add a link to the migration guide.
* 0.8.11
    * Improve instructions for custom build thanks to @azazel75.
    * Stop catching (and indirectly squelching) errors in callback functions. Fixes #281.
    * Add version number at the beginning. Thanks @szepeviktor!
    * Add note about config options that are not supported in embedded config.
    * Added img! plugin and test cases.  Thanks @asilvas!
    * Recognize Windows absolute urls. C:\, e:/, etc. Thanks @doom777!
    * Update to README.md to correct link to James Burke's site.  Thanks @kryger!
* 0.8.10
	* Add moduleType and main properties to bower.json and package.json.
* 0.8.9
	* Protect more API functions in plugins and loaders from closure compiler's
	aggressive obfuscation.
	* Switch to newer //# sourceURL syntax.
	* Stop doubling the ".js" on the sourceURL.
	* Ensure that `define` is undefined when wrapping cjs/node modules.
* 0.8.8
	* Stop double-appending .css extension in css! plugin.
	(thanks @stanislawosinski!)
* 0.8.7
	* Fix botched release wherein some dummy forgot to `bin/make-all.sh`.
* 0.8.6
	* Cram plugins: hide legacy plugin's `define` from cram parser.
* 0.8.5
	* Cram plugins: plugins are now responsible for resolving url/filepath.
	* Cram plugins: legacy loader no longer fails to add a .js extension
	  when there are dots in the file name.

----------------------------------------

API at a glance
===============

At it's core, curl.js provides an AMD environment:

```javascript
define(['dep1', 'dep2', 'dep3' /* etc */], factory);
define(['dep1', 'dep2', 'dep3' /* etc */], module);
define(module);
define(name, ['dep1', 'dep2', 'dep3' /* etc */], factory);
define(name, ['dep1', 'dep2', 'dep3' /* etc */], module);
define(name, module);
```

These all define a module per the AMD specification.

* ['dep1', 'dep2', 'dep3']: Module names or plugin-prefixed resource files.
Dependencies may be named 'require', 'exports', or 'module' and will behave
as defined in the CommonJS Modules 1.1 proposal.
* factory: Function called to define the module.  Each dependency is
  passed as a parameter to the factory.
* module: Any javascript object, function, constructor, or primitive
* name: String used to name a module. This is not necessary nor is it
  recommended.  "Named modules" are typically only created by build tools
  and AMD bundlers.

----------------------------------------

```javascript
define(function (require, exports, module) {
	var dep1 = require('app/foo');
	exports.foo2 = function () { return foo() + 2; };
});
```

Defines a module using the AMD-wrapped-CommonJS format.  If a factory function
has parameters, but the dependency list is missing, this format is assumed.
The `exports` and `module` parameters are optional, but when specified, must
be in this exact order.

----------------------------------------

```javascript
define(function (require) {
	var dep1 = require('app/foo');
	return function () { return foo() + 2; };
});
```

Another variation on AMD-wrapped-CommonJS that uses `require()` in the
tidy CommonJS manner, but returns the exports as per typical AMD.

----------------------------------------

```javascript
define(['require', 'exports', 'module'], function (require, exports, module) {
	var dep1 = require('app/foo');
	exports.foo2 = function () { return foo() + 2; };
});
```

Another way to gain access to the CommonJS-like variables, `require`,
`exports`, `module`.  When specified in the dependency list, these
"pseudo-modules" are provided as arguments to the factory function.

----------------------------------------

```javascript
var dep1 = require('app/foo');
exports.foo2 = function () { return foo() + 2; };
```

curl.js also supports *unwrapped* CommonJS modules (and node.js modules)
via the cjsm11 module loader. To use this module loader for a package, say
Backbone, you would provide it to a package config, like this:

```javascript
curl.config({
	packages: [
		{
			name: 'backbone',
			location: 'bower_components/backbone',
			main: 'backbone.min.js',
			config: { moduleLoader: 'curl/loader/cjsm11' } /* <-- hey! */
		}
	]
});
```

Read the notes in the src/curl/loader folder and the cjsm11.js file for
more information about loading CommonJS and node.js modules.

-----

curl.js's global API is for bootstrapping an app.  You would typically only use
this API *once* in your application to load the main module of your application.

For a complete description, check out the [wiki](https://github.com/cujojs/curl/wiki).

```javascript
curl(['main', 'other', 'another' /* etc */], callback, errorback);
```

Loads a module named "main" along with two other modules and then executes
callback, handing it the exported values of the modules as parameters.

* ['main', 'other', 'another']: Module names or plugin-prefixed resource files.
* callback: Function to receive modules or resources. This is where you'd
  typically start up your app. Optional.
* errorback: Function to receive an exception parameter when loading fails.
   Optional.

---------

```javascript
curl(['main', 'other', 'another' /* etc */])
	.then(callback, errorback);
```

Promises-based API for executing callbacks.

* ['main', 'other', 'another']: Module names or plugin-prefixed resource files.
* callback: Function to receive modules or resources. Optional.
* errorback: Function to call if an exception occurred while loading. Optional.
* Note: curl.js's Promises are *not* compliant with ES6 or Promises/A+ so they may not behave as you'd expect. For full compliance, use [when.js](https://github.com/cujojs/when) or any another ES6 Promise shim.
    * `when(curl(['dep1'])).then(callback);` or `Promise.resolve(curl(['dep1'])).then(callback);`

---------

```javascript
curl(config, ['main' /* etc */], callback, errorback);
```
Specify configuration options, load dependencies, and execute callback.

* config: Object containing curl configuration options (paths, etc.)
* ['main']: Module name(s).
* callback: Function to receive modules or resources. Optional.
* errorback: Function to call if an exception occurred while loading. Optional.

---------

```javascript
curl(['main', 'domReady!' /* etc */]).then(
	callback,
	errorback
);
```

```javascript
curl(['main', 'domReady!' /* etc */], function (main) {
	// do some bootstrapping here
});
```

Executes the callback when the dom is ready for manipulation AND
all dependencies have loaded.

---------

```javascript
curl(['domReady!', 'js!nonAMD.js!order', 'js!another.js!order']), function () {
	/* do something cool here */
});
```

Executes the function when the non-AMD javascript files are loaded and
the dom is ready. The another.js file will wait for the nonAMD.js file
before executing.

Note: Please use curl.js's new legacy loader for much more flexible and
sensible loading of non-AMD scripts.  Please read the docs in the
src/curl/loader folder for more information.

Note: if a file supports AMD or CommonJS module formats, you *can not* use the
js! plugin on that file.

---------

```javascript
curl(['js!nonAMD.js'])
	.next(['dep1', 'dep2', 'dep3'], function (dep1, dep2, dep3) {
		// do something before the dom is ready
	})
	.next(['domReady!'])
	.then(
		function () {
			// do something after the dom is ready
		},
		function (ex) {
			// show an error to the user
		}
	);
```

Executes callbacks in stages using `.next(deps, callback)`.

Note: `.next()` does not load resources in parallel.  Therefore, it is a
last resort when other options do not satisfy your use case.  You should
use the `preloads` config option and/or the legacy loader
whenever possible.

---------

```javascript
curl = {
	baseUrl: '/path/to/my/js',
	pluginPath: 'for/some/reason/plugins/r/here',
	paths: {
		curl: 'curl/src/curl',
		cssx: 'cssx/src/cssx',
		my: '../../my-lib/'
	},
	apiName: 'someOtherName'
};
```

If called before the `<script>` that loads curl.js, a global `curl` var will
configure curl.js when it loads.  All of the configuration parameters are
optional. curl.js tries to do something sensible in their absence. :)

Some common configuration options:

* baseUrl: the root folder to find all modules, default is the document's folder
* paths: a mapping of module paths to relative paths (from baseUrl)
* pluginPath: the place to find plugins when they are specified without a path
(e.g. "css!myCssFile" vs. "cssx/css!myCssFile") and there is no paths
mapping that applies.
* apiName: an alternate name to `curl` and `require` for curl.js's global
  variable
* apiContext: an object, rather than `window`, to place curl on when using
  `apiName`

A more complete list can be found on the
[wiki](https://github.com/cujojs/curl/wiki/Configuring-curl.js).

----------------------------------------

Very Simple Example
===================

```html
<script>

	// configure curl
	curl = {
		paths: {
			cssx: 'cssx/src/cssx/',
			stuff: 'my/stuff/'
		}
	};

</script>
<script src="../js/curl.js" type="text/javascript"></script>
<script type="text/javascript">

	curl(
		// fetch all of these resources ("dependencies")
		[
			'stuff/three', // an AMD module
			'cssx/css!stuff/base', // a css file
			'i18n!stuff/nls/str

## Extracted Code Structure & Patterns

### Source File: `README.md`
```md
curl (cujoJS resource loader)
=====================

All development for curl.js and cram.js has stopped. For the foreseeable future, we will continue to respond to issues on github, as well as in the #cujojs room on freenode.  However, keep in mind that there will be no further development, so some issues might not be resolved fully.

Also, if you are interested in becoming the lead maintainer of curl.js and/or cram.js, please let us know on #cujojs!

What is curl.js?
================

curl.js is a small and very fast AMD-compliant asynchronous loader.
Size: ~4KB (gzipped) using Google's Closure Compiler.

If you'd like to use curl.js for non-AMD modules (ordinary javascript files),
you'll want to use the legacy loader.

curl.js, like all async loaders, cannot circumvent browsers' security
restrictions when using the `file:` protocol.  Therefore, you must use
curl from a page served from a web server (i.e. using `http:` or `https:`).
Trying to run curl.js from a page loaded from your local file system
will not work correctly in all browsers.

What the heck is "cujoJS"?  cujoJS is the JavaScript Architectural Toolkit.
More info: [cujojs.com](http://cujojs.com)

What is "cram"? cram (cujoJS resource assembler) is the build tool companion to
curl.js.  You use cram to compile all of your modules into a small number of
javascript files which are loaded much faster into the browsers.

----------------------------------------

Features at a glance:
=====================

* Loads AMD-formatted javascript modules in parallel
* Loads CommonJS/node modules (v1.1 when wrapped in a `define()`)
* Loads CommonJS/node modules (unwrapped when using the cjsm11 loader)
* Loads non-AMD javascript files in parallel, too.
* Loads CSS files and text files in parallel
* Waits for dependencies (js, css, text, etc) before executing javascript
* Waits for domReady, if desired
* Allows for virtually limitless combinations of files and dependencies
* Tested with Safari 5+, IE6+, and recent Chrome, FF, Opera

More detailed information below and on the
[wiki](https://github.com/cujojs/curl/wiki).

----------------------------------------

How to get support
===============

1. Go to the issues section of the curl repo
   (https://github.com/cujojs/curl/issues) and search for an answer to your
   question or problem.
2. If no answer exists, file a new ticket!  Somebody will typically respond
   within a few hours.

It's that easy.

Got more in-depth questions?  Browse the
[cujoJS discussion group](https://groups.google.com/d/forum/cujojs) or
come chat with us on freenode @ #cujojs.

See the [wiki](https://github.com/cujojs/curl/wiki) for information about using
curl.js with jQuery, dojo, or underscore.

----------------------------------------

What's New?
=======

* 0.8.12
    * Add deprecation notice.
    * Add links to Rave Starters.
    * Add a link to the migration guide.
* 0.8.11
    * Improve instructions for custom build thanks to @azazel75.
    * Stop catching (and indirectly squelching) errors in callback functions. Fixes #281.
    * Add version number at the beginning. Thanks @szepeviktor!
    * Add note about config options that are not supported in embedded config.
    * Added img! plugin and test cases.  Thanks @asilvas!
    * Recognize Windows absolute urls. C:\, e:/, etc. Thanks @doom777!
    * Update to README.md to correct link to James Burke's site.  Thanks @kryger!
* 0.8.10
	* Add moduleType and main properties to bower.json and package.json.
* 0.8.9
	* Protect more API functions in plugins and loaders from closure compiler's
	aggressive obfuscation.
	* Switch to newer //# sourceURL syntax.
	* Stop doubling the ".js" on the sourceURL.
	* Ensure that `define` is undefined when wrapping cjs/node modules.
* 0.8.8
	* Stop double-appending .css extension in css! plugin.
	(thanks @stanislawosinski!)
* 0.8.7
	* Fix botched release wherein some dummy forgot to `bin/make-all.sh`.
* 0.8.6
	* Cram plugins: hide legacy plugin's `define` from cram parser.
* 0.8.5
	* Cram plugins: plugins are now responsible for resolving url/filepath.
	* Cram plugins: legacy loader no longer fails to add a .js extension
	  when there are dots in the file name.

----------------------------------------

API at a glance
===============

At it's core, curl.js provides an AMD environment:

```javascript
define(['dep1', 'dep2', 'dep3' /* etc */], factory);
define(['dep1', 'dep2', 'dep3' /* etc */], module);
define(module);
define(name, ['dep1', 'dep2', 'dep3' /* etc */], factory);
define(name, ['dep1', 'dep2', 'dep3' /* etc */], module);
define(name, module);
```

These all define a module per the AMD specification.

* ['dep1', 'dep2', 'dep3']: Module names or plugin-prefixed resource files.
Dependencies may be named 'require', 'exports', or 'module' and will behave
as defined in the CommonJS Modules 1.1 proposal.
* factory: Function called to define the module.  Each dependency is
  passed as a parameter to the factory.
* module: Any javascript object, function, constructor, or primitive
* name: String used to name a module. This is not necessary nor is it
  recommended.  "Named modules" are typically only created by build tools
  and AMD bundlers.

----------------------------------------

```javascript
define(function (require, exports, module) {
	var dep1 = require('app/foo');
	exports.foo2 = function () { return foo() + 2; };
});
```

Defines a module using the AMD-wrapped-CommonJS format.  If a factory function
has parameters, but the dependency list is missing, this format is assumed.
The `exports` and `module` parameters are optional, but when specified, must
be in this exact order.

----------------------------------------

```javascript
define(function (require) {
	var dep1 = require('app/foo');
	return function () { return foo() + 2; };
});
```

Another variation on AMD-wrapped-CommonJS that uses `require()` in the
tidy CommonJS manner, but returns the exports as per typical AMD.

----------------------------------------

```

### Source File: `TODO.md`
```md
# TODO

## before 0.7.4 release

* investigate all variations of data-curl-run
	* split path from file name. path = baseUrl, file = main
	* if comma-sep (data-curl-run="js/bundle,js/run"),
	  main = "run", not "bundle" ???
* document data-curl-run and link from [Configuring curl.js]
* Investigate IE intermittent silent failure issues

## possibly before 0.7.4 release

* move docs from wiki to docs folder

```

### Source File: `docs/release-notes.md`
```md
Release notes for curl.js
---

* 0.8.10
	* Add moduleType and main properties to bower.json and package.json.
* 0.8.9
	* Protect more API functions in plugins and loaders from closure compiler's
	aggressive obfuscation.
	* Switch to newer //# sourceURL syntax.
	* Stop doubling the ".js" on the sourceURL.
	* Ensure that `define` is undefined when wrapping cjs/node modules.
* 0.8.8
	* Stop double-appending .css extension in css! plugin.
	(thanks @stanislawosinski!)
* 0.8.7
	* Fix botched release wherein some dummy forgot to `bin/make-all.sh`.
* 0.8.6
	* Cram plugins: hide legacy plugin's `define` from cram parser.
* 0.8.5
	* Cram plugins: plugins are now responsible for resolving url/filepath.
	* Cram plugins: legacy loader no longer fails to add a .js extension
	  when there are dots in the file name.
* 0.8.4
	* data-curl-run now only supports scripts, not modules, and is
	  documented in the bootstrapping section of the wiki.
	  There are now fewer conflicts when defining a
	  main module in the curl config, as a result.
* 0.8.3
	* Export legacy-loaded modules with normal AMD/CommonJS module ids
	  (thanks @mmacaula!)
	* Build curl/debug into curl/dist/debug/curl.js correctly.
* 0.8.2
	* Run compile.sh from anywhere (thanks @webpro!)
	* Restore quotes to cram text plugin output (thanks @gehan!)
	* Correctly bake-in the locale module in the kitchen-sink dist build.
* 0.8.1
	* Adds a build-time (cram) plugin for the new legacy module loader.
* 0.8.0
	* Adds new curl/loader/legacy module loader that provides similar
	  functionality to RequireJS's "shim config".
	* Adds dontAddFileExt config option functionality to js! plugin and
	  curl/loader/legacy module loader.
	* Fixes configuration context mixups. Modules will get their package's
	  config unless they are loaded explicitly via a plugin and that
	  plugin has a custom configuration.
	* Paths can now be objects like packages and can have all of the same
	  properties, except `main`, i.e. `location` (or `path`), `config`, `name`.
	* Fixes an issue in node on windows wherein C: was seen as a web protocol.
	* Updates READMEs in the plugin and loader folders.
	* Drops dojo 1.6 compatibility in the "kitchen sink" distribution.
	* Adds new dojo 1.8 distribution.
* 0.7.6
	* Adds compatibility with dojo 1.8 and 1.9, including the ability to provide
	  `has` configuration via `curl.config()`. (Requires use of the
	  curl/shim/dojo18 shim.)
	* Fixes many bugs in the i18n and cjsm11 cram (build) plugins.
	* Stops encoding the output of the cram plugins that emit javascript code.
	* Adds code documentation improvements in the plugins.
	* Applies Seriously overdue README updates.
	* Restores text! plugin functionality to the "kitchen sink" build.
* 0.7.5
	* Can now resolve relative plugin ids in local require (bug fix).
* 0.7.4
	* curl.js is now available on CDN: http://cdnjs.com/#curl and
	  http://jsdelivr.com/#!curl.js
	* "main" modules specified in config are fetched after a delay for better
	  compatibility with bundles.
	* cram.js support
	* data-curl-run attribute for loading run.js files.
	* fix to stop IE6-8 complaining about sourceURL when @cc_on.
	* new debug dist version of curl.js.
	* bug fixes for running curl.js inside node.js.
* 0.7.3
	* css! plugin no longer fails when sniffing for Opera (Fixes #147)
	* new curl.config() API method (fixes #146)
	* new "main" {String|Array} config option to init loading of main modules
	  for an application
	* new i18n plugin (fixes #26)
* 0.7.2
	* css! plugin now works everywhere (closed an Opera-XDomain issue).
	* css! plugin now returns the stylesheet created (as it used to, but for
	  all browsers).
	* curl() error handler is called even if no success handler is specified.
* 0.7.1
	* fixed inability to load non-anonymous "main" modules (packages) (also #138)
	* restored ability to use urls in place of module ids as dependencies
	* fixed duplicate downloads/execution of modules if dev specified
	  module in two different ways (e.g. as module and as url) (#137)
	* fixed early callback in IE under load (#136)
	* restored plugin-specific config and paths
* 0.7.0
	* new module.config() method when using CommonJS-wrapped modules
	* dontAddFileExt config option (RegExp or string) decides whether or not
	  to add a .js file extension to module urls.
	* Implement error callbacks in require() and plugin load() methods.
	* Improved css! plugin no longer fails on blank stylesheets and supports
	  all features in all browsers (except for error callbacks in Opera, IE6,
	  Safari 5 (and below) and Firefox 8 (and below)).
	* shell scripts now work in more environments
	* many other fixes
* 0.6.8
	* IE10 compatibility! you must upgrade to 0.6.8+ to support IE10!
	* new discussion group at https://groups.google.com/d/forum/cujojs check it!
	* Fix an IE/jquery-related "Permission denied" error.
* 0.6.7
	* Fix problems using google closure compiler to create "dist" versions.
* 0.6.6
	* Fix for Safari 6's strict treatment of string properties in un-compiled
	  files (paths were broken -- thanks Tiago!)
* 0.6.5
	* better support when running under RingoJS and node.js (still experimental)
	* fixed bugs with apiContext/apiName or defineContext/defineName
	* added package.json
	* configuration can be overridden by successive calls: `curl({})`
* 0.6.4
	* curl now restores any previous curl() or define() if the dev reassigns
	  either using apiContext/apiName or defineContext/defineName
* 0.6.3
	* fix !exports option of js! plugin when file is compressed
	* now resolves arbitrarily deep double-dot module ids (dojo and node compatibility)
	* more non-standard dojo-isms added to shim/dojo16 (dojo 1.6.x and 1.7.x)
	* correctly locates relative dependencies from main modules
	* scoped `define` (e.g. `mylib.define()`)
	* new tdd/runner and tdd/undefine modules
	* new experimental shim/ssjs (to be released by v0.7)
	* minor improvements to interpretation of unwrapped CJS modules
* 0.6.2
	* curl no longer repeatedly downloads mo
```
