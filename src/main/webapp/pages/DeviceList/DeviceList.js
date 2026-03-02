/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Partial.onReady = function () {
    debugger;
    /*
     * variables can be accessed through 'Partial.Variables' property here
     * e.g. to get dataSet in a staticVariable named 'loggedInUser' use following script
     * Partial.Variables.loggedInUser.getData()
     *
     * widgets can be accessed through 'Partial.Widgets' property here
     * e.g. to get value of text widget named 'username' use following script
     * 'Partial.Widgets.username.datavalue'
     */
}; Partial.wsGetMobileByBramdsonSuccess = function (variable, data) {
    /*
       * This function will be invoked when the getMobilesByBrands service call is successful
       * variable: the service variable object
       * data: the response data from the API
       */
    debugger;
    var products = [];

    // Process the API response
    if (data && data.products && Array.isArray(data.products)) {
        products = data.products;

        // Conditionally limit results based on fromPage parameter
        var fromPage = Partial.pageParams.fromPage;
        if (fromPage !== 'ShopPhones') {
            // Limit to 4 items for pages other than ShopPhones
            products = products.slice(0, 4);
            console.log('Limited products to 4 items for page:', fromPage);
        } else {
            console.log('Showing full list for ShopPhones');
        }

        // Add checkNow=false and buyNow=true to each product
        products = products.map(function (product) {
            return Object.assign({}, product, {
                checkNow: false,
                buyNow: true,
                defaultGB: product.defaultGB == "" ? '256GB' : product.defaultGB
            });
        });
    }

    // Get the stvBYOD data
    //var byodData = Partial.Variables.stvBYOD.getData();

    // Initialize result array with stvBYOD as the first item
    // var mobilesArray = [byodData];
    var mobilesArray = [];

    // Add the processed phones from API response after stvBYOD
    mobilesArray = mobilesArray.concat(products);

    // Assign the combined array to stvMobiles model variable
    Partial.Variables.stvMobiles.dataSet = mobilesArray;

    console.log('Mobile data assigned to stvMobiles with BYOD first:', Partial.Variables.stvMobiles.dataSet);
};

Partial.buyNowClick = function ($event, widget) {
    // TODO: Implement buy now functionality
    // if (widget.mobileName != undefined) {
    //     Partial.setBreadCampDeviceDetails(widget.mobileName);
    // }
    // debugger;
};

Partial.checkNowClick = function ($event, widget) {
    // TODO: Implement check now functionality
};

Partial.stvMobilesList1Select = function ($event, widget, item, selectedItem) {
    // TODO: Implement list item selection functionality

    Partial.setBreadCampDeviceDetails(widget.mobileName);
    App.Variables.stvSelectedMobile.dataSet = widget;

    debugger;
};
Partial.setBreadCampDeviceDetails = function (mobileName) {
    App.Variables.DeviceDetailsBreadCramp.dataSet[2].label = Partial.pageParams.brandName;
    App.Variables.DeviceDetailsBreadCramp.dataSet[3].label = mobileName;
}
