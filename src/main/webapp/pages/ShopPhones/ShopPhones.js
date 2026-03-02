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

Page.getBrandsServiceVariableonSuccess = function (variable, data) {
    // Extract brand names from response data
    var brandNames = [];

    if (data && data.brands && Array.isArray(data.brands)) {
        brandNames = data.brands.map(function (brand) {
            return brand.brandName;
        }).filter(function (name) {
            return name !== null && name !== undefined;
        });
    }

    // Remove duplicates using Set
    var uniqueBrands = Array.from(new Set(brandNames));

    // Take first four unique brand names
    var firstFourBrands = uniqueBrands.slice(0, 4);

    // Assign to stvBrands model variable
    Page.Variables.stvBrands.dataSet = firstFourBrands;
};

Page.wsGetMobileByBramdsonSuccess = function (variable, data) {
    /*
     * This function will be invoked when the getMobilesByBrands service call is successful
     * variable: the service variable object
     * data: the response data from the API
     */
    debugger;
    // Get the stvBYOD data
    var byodData = Page.Variables.stvBYOD.getData();

    // Initialize result array with stvBYOD as the first item
    var mobilesArray = [byodData];

    // Add the phones from API response after stvBYOD
    // Add checkNow=false and buyNow=true to each product
    if (data && data.products && Array.isArray(data.products)) {
        var productsWithFlags = data.products.map(function (product) {
            return Object.assign({}, product, {
                checkNow: false,
                buyNow: true,
                defaultGB: product.defaultGB == "" ? '256GB' : product.defaultGB
            });
        });
        mobilesArray = mobilesArray.concat(productsWithFlags);
    }

    // Assign the combined array to stvMobiles model variable
    Page.Variables.stvMobiles.dataSet = mobilesArray;

    console.log('Mobile data assigned to stvMobiles with BYOD first:', Page.Variables.stvMobiles.dataSet);
};
