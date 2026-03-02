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
    Page.Variables.ordersData.dataSet = [];
};

Page.openTrackOrderDialog = function (itemIndex) {
    debugger;
    // Get current list item data
    var currentItem = Page.Widgets.ordersDataList1.selecteditem;

    // Get orderId from service variable
    var serviceOrderId = '';
    if (Page.Variables.wsgetOrdersByUserId.dataSet &&
        Page.Variables.wsgetOrdersByUserId.dataSet.data &&
        Page.Variables.wsgetOrdersByUserId.dataSet.data[0]) {
        serviceOrderId = '#' + Page.Variables.wsgetOrdersByUserId.dataSet.data[0].id;
    }

    // Update trackOrderData with current item details and service orderId
    Page.Variables.trackOrderData.setData({
        orderId: serviceOrderId,
        productImage: currentItem.productImage,
        productName: currentItem.productName,
        price: currentItem.price,
        estimatedDelivery: '', // Placeholder - will be populated by future service call
        updatedTime: '', // Placeholder - will be populated by future service call
        status: '' // Placeholder - will be populated by future service call
    });


    // Open the track order dialog
    Page.Widgets.trackOrderDialog.open();
    Page.Variables.wsGetShipmentWithOrderId.invoke();
};

Page.wsgetOrdersByUserIdonSuccess = function (variable, data) {
    debugger;
    if (data && data.data && Array.isArray(data.data)) {
        var transformedData = [];

        data.data.forEach(function (order) {
            if (order.productOrderItem && Array.isArray(order.productOrderItem)) {
                order.productOrderItem.forEach(function (item) {
                    var productImage = '';
                    if (item.product && item.product.attchment && item.product.attchment[0] && item.product.attchment[0].href) {
                        productImage = item.product.attchment[0].href;
                    }

                    var productName = '';
                    if (item.product && item.productOffering && item.productOffering.name) {
                        productName = item.productOffering.name;
                    }

                    var price = '$0.00';
                    if (item.itemPrice && item.itemPrice[0] && item.itemPrice[0].price && item.itemPrice[0].price.dutyFreeAmount && item.itemPrice[0].price.dutyFreeAmount.value) {
                        price = '$' + item.itemPrice[0].price.dutyFreeAmount.value + '.00';
                    }

                    var orderedDate = '';
                    if (order.requestedStartDate) {
                        orderedDate = moment(order.requestedStartDate).format('MM/DD/YYYY');
                    }

                    transformedData.push({
                        orderId: '#' + order.id,
                        orderedDate: orderedDate,
                        productImage: productImage,
                        productName: productName,
                        price: price
                    });
                });
            }
        });

        Page.Variables.ordersData.setData(transformedData);
    }
};

Page.wsgetOrdersByUserIdonBeforeDatasetReady = function (variable, data) {
    // Placeholder for future logic
    return data;
};

Page.wsgetOrdersByUserIdonBeforeUpdate = function (variable, inputData, options) {
    // Placeholder for future logic
}; Page.wsGetShipmentWithOrderIdonSuccess = function (variable, data) {
    // Get the shipment data from the service response
    var shipmentData = Page.Variables.wsGetShipmentWithOrderId.dataSet;
    debugger;
    if (shipmentData && shipmentData.data && shipmentData.data.length > 0) {
        var data = shipmentData.data[0];

        // Update dialog widgets with service response
        //Page.Widgets.estimatedValue.caption = data.estimatedDeliveryDate || 'N/A';
        //Page.Widgets.updatedValue.caption = data.statusChangeDate || 'N/A';
        Page.Widgets.statusLabel.caption = data.status || 'Unknown';
        Page.Variables.trackOrderData.dataSet.estimatedDelivery = data.estimatedDeliveryDate || 'N/A';
        Page.Variables.trackOrderData.dataSet.updatedTime = data.statusChangeDate || 'N/A';
        Page.Variables.trackOrderData.dataSet.status = data.status || 'Unknown';

        // Calculate and update progress percentage
        Page.Widgets.shippingProgress.datavalue = Page.getShipmentProgressPercentage(data.status);
    }


};

Page.getShipmentProgressPercentage = function (status) {
    var statusMap = {
        'Order Placed': 16,
        'Order Confirmed': 33,
        'Dispatched': 50,
        'Shipped': 66,
        'Out for Delivery': 83,
        'Delivered': 100
    };
    return statusMap[status];
};

Page.wsGetShipmentWithOrderIdonError = function (variable, error) {
    console.error('Failed to fetch shipment details:', error);
    Page.Widgets.estimatedValue.caption = 'Unable to load';
    Page.Widgets.statusLabel.caption = 'Error loading status';
    Page.Widgets.shippingProgress.datavalue = 0;
};

Page.button1Click = function (index) {
    // var orderData = Page.Widgets.ordersDataList1.selecteditem;
    // debugger;
    // // if (orderData && orderData.orderId) {
    // //     var cleanOrderId = orderData.orderId.replace('#', '');
    // //     Page.Variables.wsGetShipmentWithOrderId.setInput('orderId', cleanOrderId);
    // //     Page.Variables.wsGetShipmentWithOrderId.invoke();
    // //     Page.Widgets.trackOrderDialog.open();
    // // }
    Page.openTrackOrderDialog(index);
};
