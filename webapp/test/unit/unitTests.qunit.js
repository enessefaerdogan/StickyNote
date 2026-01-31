/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/smod/ux/stn/stickynote/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
