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
    Page.Variables.inactiveLines.dataSet = [];
    Page.Variables.activeLines.dataSet = [];
}; Page.DBCGetUserSimOrdersonSuccess = function (variable, data) {
    // if (data) {
    //     debugger
    //     var mappedData = {
    //         id: data[0].id,
    //         name: data[0].username || '',
    //         planType: data[0].plantype || '',
    //         isPrimary: true,
    //         simType: data[0].simtype || '',
    //         avatar: data[0].planimage,
    //         avatarLabel: data[0].plantype || ''
    //     };
    //     Page.Variables.activeLines.dataSet = [mappedData];
    // }
    if (data) {
        debugger
        var lines = []
        var inactivelines = [];
        for (var i = 0; i < data.length; i++) {
            var mappedData = {
                id: data[i].id,
                name: data[i].username || '',
                planType: data[i].plantype || '',
                isPrimary: true,
                simType: data[i].simtype || '',
                avatar: data[i].planimage,
                avatarLabel: data[i].plantype || '',
                orderid: data[i].orderid
            };
            if (data[i].active != false) {

                lines.push(mappedData);
            }
            else {
                inactivelines.push(mappedData);
            }
        }
        Page.Variables.activeLines.dataSet = lines;
        Page.Variables.inactiveLines.dataSet = inactivelines;
    }
};
Page.activate_button2Click = function ($event, widget, item, currentItemWidgets) {
    debugger;
    App.Variables.stvOrderId.dataSet.dataValue = item.orderid;
    App.Variables.stvOrderId.dataSet = item.orderid;
};
