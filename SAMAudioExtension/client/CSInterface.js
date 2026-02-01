/**
 * CSInterface - Communication interface for Adobe CEP extensions
 * Simplified version with core functionality for SAM Audio extension
 */

var CSInterface = (function() {
    "use strict";

    /**
     * @class CSInterface
     * This is the entry point to the CEP extensibility infrastructure.
     */
    var CSInterface = function() {};

    /**
     * Evaluates a script in the host application.
     * @param {string} script - The ExtendScript to evaluate
     * @param {function} callback - Optional callback function
     */
    CSInterface.prototype.evalScript = function(script, callback) {
        if (callback === null || callback === undefined) {
            callback = function(result) {};
        }

        window.__adobe_cep__.evalScript(script, callback);
    };

    /**
     * Get system path
     * @param {string} pathType - Path type
     */
    CSInterface.prototype.getSystemPath = function(pathType) {
        var path = decodeURI(window.__adobe_cep__.getSystemPath(pathType));
        return path;
    };

    /**
     * Get extension path
     */
    CSInterface.prototype.getExtensionPath = function() {
        return this.getSystemPath("extension");
    };

    /**
     * Open a URL in the default browser
     * @param {string} url - The URL to open
     */
    CSInterface.prototype.openURLInDefaultBrowser = function(url) {
        window.__adobe_cep__.openURLInDefaultBrowser(url);
    };

    /**
     * Get host environment info
     */
    CSInterface.prototype.getHostEnvironment = function() {
        var hostEnv = window.__adobe_cep__.getHostEnvironment();
        return JSON.parse(hostEnv);
    };

    /**
     * Close the extension
     */
    CSInterface.prototype.closeExtension = function() {
        window.__adobe_cep__.closeExtension();
    };

    /**
     * Dispatch a CEP event
     * @param {CSEvent} event - The event to dispatch
     */
    CSInterface.prototype.dispatchEvent = function(event) {
        if (typeof event.data === "object") {
            event.data = JSON.stringify(event.data);
        }

        window.__adobe_cep__.dispatchEvent(event);
    };

    /**
     * Register an event listener
     * @param {string} type - Event type
     * @param {function} listener - Event listener
     */
    CSInterface.prototype.addEventListener = function(type, listener) {
        window.__adobe_cep__.addEventListener(type, listener);
    };

    /**
     * Remove an event listener
     * @param {string} type - Event type
     * @param {function} listener - Event listener
     */
    CSInterface.prototype.removeEventListener = function(type, listener) {
        window.__adobe_cep__.removeEventListener(type, listener);
    };

    /**
     * Request to open the extension in a browser
     * @param {string} url - The URL to open (optional)
     */
    CSInterface.prototype.requestOpenExtension = function(url) {
        window.__adobe_cep__.requestOpenExtension(url);
    };

    /**
     * Get the scale factor of the screen
     */
    CSInterface.prototype.getScaleFactor = function() {
        var hostEnv = this.getHostEnvironment();
        return hostEnv.appSkinInfo.scaleFactor;
    };

    /**
     * Set panel height
     * @param {number} height - Height in pixels
     */
    CSInterface.prototype.resizeContent = function(width, height) {
        window.__adobe_cep__.resizeContent(width, height);
    };

    /**
     * CSEvent class for dispatching events
     */
    var CSEvent = function(type, scope, appId, extensionId) {
        this.type = type;
        this.scope = scope || "GLOBAL";
        this.appId = appId || window.__adobe_cep__.getCurrentAppId();
        this.extensionId = extensionId || window.__adobe_cep__.getExtensionId();
        this.data = "";
    };

    /** Event Scopes */
    CSEvent.SCOPE_APPLICATION = "APPLICATION";
    CSEvent.SCOPE_GLOBAL = "GLOBAL";

    return {
        CSInterface: CSInterface,
        CSEvent: CSEvent
    };
}());

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CSInterface;
}
