/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Partial.onReady = function () {
};;
Partial.button1Click = function ($event, widget) {
    var cartItemLength = Partial.Widgets.cartItemsList.dataset.length;
    if (cartItemLength && cartItemLength === 2) {
        App.Actions.goToPage_ShoppingCart.invoke();
    } else if (Partial.pageParams.toPageName === "SelectPhone") {
        App.Actions.goToPage_SelectPhone.invoke();
    } else if (Partial.pageParams.toPageName === "Bring you Own phone" || Partial.pageParams.toPageName === "ShippingCart") {
        App.Actions.goToPage_ShoppingCart.invoke();
    } else if (Partial.pageParams.toPageName === "Buy a new one") {
        App.Actions.goToPage_ShopPhones.invoke();
    } else if (Partial.pageParams.toPageName === "DeviceDetails") {
        App.Actions.goToPage_ShoppingCart.invoke();
    }
};
Partial.itemLinkClick = function ($event, widget, item, currentItemWidgets) {
    var widgetText = widget.caption || '';
    if (widgetText === 'Change plan') {
        App.Actions.goToPage_ShopPlans.invoke();
    } else if (widgetText === 'Change phone') {
        App.Actions.goToPage_ShopPhones.invoke();
    }
};
