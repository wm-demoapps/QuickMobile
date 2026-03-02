/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Partial.onReady = function () {
    /*
     * variables can be accessed through 'Partial.Variables' property here
     * e.g. to get dataSet in a staticVariable named 'loggedInUser' use following script
     * Partial.Variables.loggedInUser.getData()
     *
     * widgets can be accessed through 'Partial.Widgets' property here
     * e.g. to get value of text widget named 'username' use following script
     * 'Partial.Widgets.username.datavalue'
     */
};
Partial.iccidcodeKeypress = function ($event, widget) {
    // Partial.restrictNumericInput($event, widget, 20);


};

Partial.restrictNumericInput = function ($event, widget, maxLength) {
    let val = (widget.displayValue ?? "").replace(/\D/g, "");
    debugger;
    if (!/\d/.test($event.key) || val.length >= maxLength) {
        $event.preventDefault();
    }
};
