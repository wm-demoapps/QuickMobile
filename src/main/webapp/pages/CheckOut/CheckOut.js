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
    var userInfo = Page.getUserInfo();
    Page.userId = userInfo.id;
    Page.userName = userInfo.name;
    Page.loadPaypalScript();
};
Page.loadPaypalScript = function () {
    var script = document.createElement('script');
    script.src = "";

    function onPaypalScriptLoadSuccess() {
        Page.isPaypalLoaded = true;
        //Page.renderPaypal();
    }

    function onPaypalScriptLoadError() {
        Page.isPaypalLoaded = false;
        console.log("Paypal script load error with provided Client Id");
    }

    script.onload = onPaypalScriptLoadSuccess;
    script.onerror = onPaypalScriptLoadError;

    if (!Page.isPaypalLoaded) {
        document.head.appendChild(script);
    }
}
Page.renderPaypal = function () {

    let payPalContainer = document.querySelector("#paypal-button-container");
    if (payPalContainer) {
        payPalContainer.innerHTML = '';
        paypal && paypal.Buttons({
            style: {
                layout: 'vertical',
                color: 'blue',
                shape: 'pill',
                label: 'paypal'
            },

            onInit: function (data, actions) {

            },

            createOrder: function (data, actions) {
                return actions.order.create({
                    purchase_units: [{
                        amount: {
                            value: Page.totalAmount ? Page.totalAmount : "1.00" // Total amount
                        }
                    }]
                });
            },

            onApprove: function (data, actions) {
                return actions.order.capture().then(function (details) {
                    Page.Variables.wsUpdatePaymentById.invoke();
                });
            },

            onCancel: function (data) {

                Page.Widgets.paypalpaymentgateway.close()
                Page.onCancel(data);
            },

            onError: function (err) {
                Page.Widgets.paypalpaymentgateway.close()
                Page.onError(err);
            }
        }).render('#paypal-button-container');
    }
}

Page.DBcreateAddressonBeforeUpdate = function (variable, inputData, options) {
    // Set hardcoded values for userId and addressType
    //inputData.Addresses.userId = Page.userId;;
    inputData.Addresses.userId = 2;
    inputData.Addresses.addressTypeId = 2;
};
Page.DBcreateAddressonSuccess = function (variable, data) {
    Page.Variables.wsCreateOrder.invoke();
};
Page.wsCreateOrderonBeforeUpdate = function (variable, inputData, options) {

    inputData.RequestBody = JSON.parse(inputData.RequestBody);
    inputData.RequestBody.productOrderItem = [];

    App.Variables.wsGetCartByUserId.dataSet.data[0].cartItem.forEach((item, index) => {
        let orderItem = structuredClone(Page.Variables.stvOrderItem.dataSet);
        orderItem.id = item.id;

        orderItem.itemPrice[0].priceType = item.itemPrice[0].priceType;
        orderItem.itemPrice[0].price.dutyFreeAmount.unit = item.itemPrice[0].price.dutyFreeAmount.unit;
        orderItem.itemPrice[0].price.dutyFreeAmount.value = item.itemPrice[0].price.dutyFreeAmount.value;
        orderItem.itemPrice[0].price.taxIncludedAmount.unit = item.itemPrice[0].price.taxIncludedAmount.unit;
        orderItem.itemPrice[0].price.taxIncludedAmount.value = item.itemPrice[0].price.taxIncludedAmount.value;

        orderItem.product.productCharacteristic[0].id = item.productOffering.id;
        orderItem.product.productCharacteristic[0].name = item.product.productCharacteristic[0].name;
        orderItem.product.productCharacteristic[0].value = item.product.productCharacteristic[0].value;
        orderItem.product.productCharacteristic[0].valueType = item.product.productCharacteristic[0].valueType;

        orderItem.product.productSpecification.id = item.productOffering.id;
        orderItem.product.productSpecification.name = item.product.productCharacteristic[0].name;


        orderItem.productOffering.id = item.productOffering.id;
        orderItem.productOffering.name = item.productOffering.name;




        inputData.RequestBody.productOrderItem.push(orderItem);
    });

    inputData.RequestBody.relatedParty.forEach(party => {
        if (party.role.toLowerCase() === "customer") {
            party.partyOrPartyRole.id = Page.userId;
            party.partyOrPartyRole.name = Page.userName;
        }
    });
};
Page.wsCreateOrderonSuccess = function (variable, data) {


};

Page.getUserInfo = function () {
    var loggedInUser = App.Variables.loggedInUser;

    if (loggedInUser && loggedInUser.dataSet && loggedInUser.dataSet.id) {
        return {
            name: loggedInUser.dataSet.username || loggedInUser.dataSet.name || '',
            id: loggedInUser.dataSet.id
        };
    } else {
        var clientId = document.cookie.split('; ')
            .find(function (row) { return row.startsWith('clientId='); });

        return {
            name: 'guest',
            id: clientId ? clientId.split('=')[1] : ''
        };
    }
}
Page.paypalpaymentgatewayOpened = function ($event, widget) {
    Page.renderPaypal()
};

Page.button4Click = function ($event, widget) {

    var orderdata = Page.Variables.wsCreateOrder.dataSet.data;

    if (!orderdata || !orderdata.productOrderItem) {
        console.error("Order data is not available");
        return;
    }

    var ordrItems = orderdata.productOrderItem.map(function (item, index) {
        var amount = 0;
        var taxAmount = 0;

        item.itemPrice.forEach(function (priceItem) {
            var dutyFree = priceItem.price.dutyFreeAmount && priceItem.price.dutyFreeAmount.value ? priceItem.price.dutyFreeAmount.value : 0;
            var taxIncluded = priceItem.price.taxIncludedAmount && priceItem.price.taxIncludedAmount.value ? priceItem.price.taxIncludedAmount.value : 0;
            amount += dutyFree;
            taxAmount += (taxIncluded - dutyFree);
        });

        var name = item.productOffering.name;
        var totalAmount = amount + taxAmount;

        return {
            id: (index + 1).toString(),
            name: name,
            amount: { unit: "USD", value: amount },
            taxAmount: { unit: "USD", value: taxAmount },
            totalAmount: { unit: "USD", value: totalAmount },
            item: {
                id: orderdata.id,
                href: orderdata.href,
                "@referredType": "ProductOrder"
            }
        };
    });

    var overallAmount = ordrItems.reduce(function (sum, i) { return sum + i.amount.value; }, 0);
    var overallTax = ordrItems.reduce(function (sum, i) { return sum + i.taxAmount.value; }, 0);
    var overallTotal = ordrItems.reduce(function (sum, i) { return sum + i.totalAmount.value; }, 0);
    Page.totalAmount = overallTotal;
    Page.overallAmountObj = { unit: "USD", value: overallAmount };
    Page.taxAmountObj = { unit: "USD", value: overallTax };
    Page.totalAmountObj = { unit: "USD", value: overallTotal };
    Page.ordrItems = ordrItems;
    Page.Variables.wsCreatePayment.invoke();
};


Page.wsCreatePaymentonBeforeUpdate = function (variable, inputData, options) {

    if (inputData.RequestBody) {
        inputData.RequestBody.amount = Page.overallAmountObj;
        inputData.RequestBody.taxAmount = Page.taxAmountObj;
        inputData.RequestBody.totalAmount = Page.totalAmountObj;
        inputData.RequestBody.paymentItem = Page.ordrItems;
    }
};
Page.wsCreatePaymentonSuccess = function (variable, data) {
    Page.Widgets.paypalpaymentgateway.open();
}; Page.wsUpdateOrderByIdonBeforeUpdate = function (variable, inputData, options) {
    inputData.RequestBody.payment = Page.Variables.wsUpdatePaymentById.dataSet;

}; Page.wsUpdateOrderByIdonSuccess = function (variable, data) {
    Page.Variables.wsDeleteCartById.invoke();
}; Page.wsDeleteCartByIdonBeforeUpdate = function (variable, inputData, options) {

};
Page.wsDeleteCartByIdonSuccess = function (variable, data) {
    App.Variables.wsGetCartByUserId.dataSet.data[0] = "";
    // Page.Variables.lvInsertUserSimOrder.invoke();
    Page.Variables.DBcreateUserSimOrders.invoke();
    // Page.Widgets.paypalpaymentgateway.close();
    // Page.Widgets.dialogConfirmation.open();
}; Page.wsGetOrderByIdonSuccess = function (variable, data) {
    App.Variables.stvOrderId.dataSet = data.data.id;
    const dataPlanItem = data.data.productOrderItem?.find(item =>
        (item.product.category || []).some(cat => cat.id === 'dataplans')
    );
    Page.planName = dataPlanItem?.productOffering?.name || '';
    Page.PlanImage = dataPlanItem?.product?.attchment?.[0]?.href || '';
    Page.calculateTotalCharges();
};

Page.calculateTotalCharges = function () {
    var totalAmount = 0;
    var productOrderItems = Page.Variables.wsGetOrderById.dataSet.data.productOrderItem;

    if (productOrderItems && productOrderItems.length > 0) {
        for (var i = 0; i < productOrderItems.length; i++) {
            var itemPrices = productOrderItems[i].itemPrice;
            if (itemPrices && itemPrices.length > 0) {
                for (var j = 0; j < itemPrices.length; j++) {
                    if (itemPrices[j].price && itemPrices[j].price.dutyFreeAmount && itemPrices[j].price.dutyFreeAmount.value) {
                        totalAmount += itemPrices[j].price.dutyFreeAmount.value;
                    }
                }
            }
        }
    }

    Page.totalAmount = totalAmount.toFixed(2);
}

Page.button3Click = function ($event, widget) {
    var currentStepName = Page.Widgets.wizard1.currentStep;
    if (currentStepName && currentStepName.name === 'wizardstep1') {
        Page.Widgets.createAddressesForm1.submit();
    } else if (currentStepName && currentStepName.name === 'wizardstep2') {
        Page.Widgets.wizard1.next();
    }
};
Page.button6Click = function ($event, widget) {
    Page.Variables.selectedPaymentType.setData({ dataValue: 'Paypal' });
};
Page.button7Click = function ($event, widget) {
    Page.Variables.selectedPaymentType.setData({ dataValue: 'Card' });
}; Page.lvInsertUserSimOrderonSuccess = function (variable, data) {
    Page.Widgets.paypalpaymentgateway.close();
    Page.Widgets.dialogConfirmation.open();
}; Page.DBcreateUserSimOrdersonBeforeUpdate = function (variable, inputData, options) {

};
Page.DBcreateUserSimOrdersonSuccess = function (variable, data) {
    Page.Widgets.paypalpaymentgateway.close();
    Page.Widgets.dialogConfirmation.open();
};
Page.switch1Click = function ($event, widget) {


    Page.Variables.selectedPaymentType.setData({ dataValue: widget.displayValue });
};
Page.wsGetOrderByOrderIdList1Beforedatarender = function (widget, $data) {

    Page.productId = $data.at(-1)?.product?.productSpecification?.id;

};
Page.wsGetOrderByOrderIdList1_2Beforedatarender = function (widget, $data) {
    Page.productId = $data.at(-1)?.product?.productSpecification?.id;
};
