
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
Partial.button3Click = function ($event, widget) {
    if (App.Variables.loggedInUser.dataSet.isAuthenticated)
        App.Widgets.dialogLogout.open();
    else {
        App.Widgets.CommonLoginDialog.open();
    }
};

Partial.anchor2Click = function ($event, widget) {
    if (Partial.Variables.wsGetCartByUserId.dataSet.data &&
        Partial.Variables.wsGetCartByUserId.dataSet.data[0] &&
        Partial.Variables.wsGetCartByUserId.dataSet.data[0].cartItem &&
        Partial.Variables.wsGetCartByUserId.dataSet.data[0].cartItem.length > 0) {
        App.Actions.goToPage_ShoppingCart.invoke();
    }
}
