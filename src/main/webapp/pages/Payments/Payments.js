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
    Partial.Variables.paymentDataModel.dataSet.products = [];
    Partial.Variables.paymentDataModel.dataSet.deviceCharges = [];
};

Partial.wsGetPaymentsByUserIdWithProductOrderonSuccess = function (variable, data) {
    debugger;
    if (data && data.data.length > 0 && data.data[0].ProductOrder && data.data[0].ProductOrder.productOrderItem) {
        var productOrderItems = data.data[0].ProductOrder.productOrderItem;

        Partial.Variables.paymentDataModel.dataSet.products = productOrderItems.map(function (item) {
            return {
                image: _.get(item, 'product.attchment[0].href', ''),
                name: _.get(item, 'productOffering.name', ''),
                price: _.get(item, 'itemPrice[0].price.dutyFreeAmount.value', '')
            };
        });
    }
    if (data && data.data.length > 0 && data.data[0].paymentItem) {
        var paymentItems = data.data[0].paymentItem;
        Partial.Variables.paymentDataModel.dataSet.deviceCharges = paymentItems.map(function (item) {
            return {
                itemName: _.get(item, 'name', ''),
                itemPrice: _.get(item, 'amount.value', '')
            };
        });

        // Calculate total tax amount from all payment items
        var totalTaxAmount = paymentItems.reduce(function (sum, item) {
            var taxValue = parseFloat(_.get(item, 'taxAmount.value', 0));
            return sum + taxValue;
        }, 0);

        // Calculate total item amounts from all payment items
        var totalItemAmount = paymentItems.reduce(function (sum, item) {
            var itemValue = parseFloat(_.get(item, 'amount.value', 0));
            return sum + itemValue;
        }, 0);

        // Calculate total charges (sum of item amounts + sum of tax amounts)
        var totalCharges = totalItemAmount + totalTaxAmount;

        // Update paymentDataModel with calculated total charges
        Partial.Variables.paymentDataModel.dataSet.totalCharges = totalTaxAmount.toFixed(2);
        Partial.Variables.paymentDataModel.dataSet.totalPayment = data.data[0].amount.value;
        debugger
    }
};
