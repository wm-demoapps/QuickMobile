/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.onReady = function () {
    /*
     * variables can be accessed through 'Page.Variables' property here
     * e.g. to get dataSet in a staticVariable named 'loggedInUser' use following script
     * Page.Variables.loggedInUser.getData()
     *
     * widgets can be accessed through 'Page.Widgets' property here
     * e.g. to get value of text widget named 'username' use following script
     * 'Page.Widgets.username.datavalue'
     */
};
Page.anchor2Click = function ($event, widget) {
    Page.Widgets.editUsersForm1.edit = true;
    Page.Widgets.editUsersForm1.buttonArray[0].show = true
    Page.Widgets.editUsersForm1.buttonArray[1].show = true


    debugger;
};
Page.anchor2_1Click = function ($event, widget) {
    debugger;
    Page.Widgets.save.show = true;
    Page.Widgets.reset.show = true;
};
Page.editUsersForm1Beforesubmit = function ($event, widget, $data) {
    debugger;
    // return false;
};
Page.AddressesLiveForm1Beforeservicecall = function ($event, $operation, $data, options) {
    debugger;
    //return false;
};
Page.editUsersForm1Success = function ($event, widget, $data) {
    Page.Widgets.editUsersForm1.edit = true;
    Page.Widgets.editUsersForm1.buttonArray[0].show = false;
    Page.Widgets.editUsersForm1.buttonArray[1].show = false;

};
Page.AddressesLiveForm1Success = function ($event, $operation, $data) {
    Page.Widgets.save.show = false;
    Page.Widgets.reset.show = false;
};
