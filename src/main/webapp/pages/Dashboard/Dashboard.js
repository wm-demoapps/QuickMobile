/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.onReady = function () {
    var userInfo = App.getLoggedInUserInfo();
    Page.UserId = userInfo.id;

    // Auto-select list item when cart data is available
    Page.autoSelectListItem();
};

// Function to automatically select matching list item
Page.autoSelectListItem = function () {
    // Check if cart data exists
    var cartData = App.Variables.wsGetCartByUserId;
    var plansList = Page.Widgets.getPlansPostApIList1;

    if (!cartData || !cartData.dataSet || !cartData.dataSet.data || !cartData.dataSet.data[0]) {
        console.log('Cart data not available for auto-selection');
        return;
    }

    var cart = cartData.dataSet.data[0];

    // Check if cart has items with productOffering
    if (!cart.cartItem || cart.cartItem.length === 0 || !cart.cartItem[0].productOffering) {
        console.log('No cart items with productOffering found');
        return;
    }

    var productOfferingId = cart.cartItem[0].productOffering.id;

    if (!productOfferingId) {
        console.log('Product offering ID not found in cart');
        return;
    }

    // Get the plans list dataset
    var plansData = Page.Variables.getPlansServiceVar.dataSet;

    if (!plansData || !plansData.data || plansData.data.length === 0) {
        console.log('Plans data not available');
        return;
    }

    // Find matching item in the list
    var matchingItem = _.find(plansData.data, function (item) {
        return item.id === productOfferingId;
    });

    if (matchingItem) {
        // Set the selected item on the list widget
        plansList.selecteditem = matchingItem;
        console.log('Auto-selected plan with ID: ' + productOfferingId);
    } else {
        console.log('No matching plan found for product offering ID: ' + productOfferingId);
    }
};

Page.cartAPIonSuccess = function (variable, data) {

    // Show the mini cart container on successful cart creation
    // Page.Widgets.containerMiniCart.show = true;

    // Store cart data in session storage for persistence
    if (data && data.data && data.data.id) {
        App.Variables.wsGetCartByUserId.dataSet.data[0] = data.data;
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.data.id;
        App.Variables.stvCartItems.dataSet = data.data;

    }
};

Page.choosePlanClick = function ($event, widget, item, currentItemWidgets) {

    Page.Variables.selectedPlanId.dataSet = item.id;

    var cartData = App.Variables.wsGetCartByUserId.dataSet.data[0];
    var hasCart = cartData && cartData.id ? cartData.id : "";
    Page.loggedInUser = App.getLoggedInUserInfo();
    if (hasCart) {
        var cartId = cartData && cartData.id ? cartData.id : "";
        var productOfferingPrice = item.productOfferingPrice && item.productOfferingPrice.length > 0 ? item.productOfferingPrice[0] : null;
        var itemTerm = item.itemTerm || [];

        var itemPrice = [];
        var itemTotalPrice = [];

        if (productOfferingPrice) {
            var priceDetail = {
                "@type": "CartPrice",
                "price": {
                    "@type": "Price",
                    "taxIncludedAmount": {
                        "unit": productOfferingPrice.price && productOfferingPrice.price.unit || "USD",
                        "value": productOfferingPrice.price && productOfferingPrice.price.value || 0
                    },
                    "dutyFreeAmount": {
                        "unit": productOfferingPrice.price && productOfferingPrice.price.unit || "USD",
                        "value": productOfferingPrice.price && productOfferingPrice.price.value || 0
                    }
                },
                "priceType": productOfferingPrice.priceType || "recurring",
                "description": productOfferingPrice.description || "recurring",
                "productOfferingPrice": {
                    "@referredType": "ProductOfferingPrice",
                    "@type": "ProductOfferingPriceRef",
                    "name": productOfferingPrice.name || "Basic Prepaid Price",
                    "id": productOfferingPrice.id || "basic-price",
                    "href": productOfferingPrice.href || ""
                },
                "recurringChargePeriod": productOfferingPrice.recurringChargePeriod || "month"
            };
            itemPrice.push(priceDetail);
            itemTotalPrice.push(priceDetail);
        }

        var productCharacteristics = App.convertPlanCharacteristics(item);

        var productRelatedParty = [
            {
                "role": "Customer",
                "@type": "RelatedPartyOrPartyRole",
                "partyOrPartyRole": {
                    "id": Page.loggedInUser.id,
                    "name": Page.loggedInUser.name,
                    "@type": "PartyOrPartyRole",
                    "@referredType": "Individual"
                }
            }
        ];

        var cartItem = {
            "product": {
                "@type": "Product",
                "name": item.name,
                "productCharacteristic": productCharacteristics,
                "relatedParty": productRelatedParty
            },
            "productOffering": {
                "@type": "ProductOfferingRef",
                "name": item.name,
                "id": item.id
            },
            "quantity": "1",
            "action": "add",
            "status": "active",
            "itemPrice": itemPrice,
            "itemTotalPrice": itemTotalPrice,
            "itemTerm": itemTerm,
            "category": [{ name: "Data Plans", id: "dataplans" }],
            "note": []
        };

        var fullCartData = cartData;
        var updatePayload;
        var originalCartItems = cartData.cartItem || []
        var filteredCartItems = _.filter(originalCartItems, function (item) {
            var hasDataPlansCategory = _.some(item.category || [], function (cat) {
                return cat.id === 'dataplans';
            });
            return !hasDataPlansCategory;
        });

        var finalCartItems = filteredCartItems ? [...filteredCartItems, cartItem] : [cartItem];
        var calculatedCartTotalPrice = App.calculateCartTotal(finalCartItems);

        if (fullCartData && fullCartData.id) {
            updatePayload = {
                "@type": fullCartData["@type"] || "ShoppingCart",
                "id": fullCartData.id,
                "name": fullCartData.name,
                "description": fullCartData.description,
                "href": fullCartData.href,
                "creationDate": fullCartData.creationDate,
                "updateDate": new Date().toISOString(),
                "status": fullCartData.status || "inPreparation",
                "validFor": fullCartData.validFor,
                "cartTotalPrice": calculatedCartTotalPrice,
                "relatedParty": fullCartData.relatedParty || [],
                "cartItem": finalCartItems
            };
        } else {
            updatePayload = {
                "cartItem": [cartItem]
            };
        }

        Page.Variables.sv_updateCart.setInput({
            "shoppingCartId": fullCartData.id,
            "RequestBody": updatePayload
        });
        Page.Variables.sv_updateCart.invoke();
    } else {


        var productCharacteristics = App.convertPlanCharacteristics(item);

        var productRelatedParty = [
            {
                "role": "Customer",
                "@type": "RelatedPartyOrPartyRole",
                "partyOrPartyRole": {
                    "id": Page.loggedInUser.id,
                    "name": Page.loggedInUser.name,
                    "@type": "PartyOrPartyRole",
                    "@referredType": "Individual"
                }
            }
        ];

        var cartRequestBody = {
            "@type": "ShoppingCart",
            "cartItem": [
                {
                    "action": "add",
                    "quantity": 1,
                    "status": "active",
                    "@type": "CartItem",
                    "id": item.id,
                    "product": {
                        "name": item.name,
                        "@type": "Product",
                        "productCharacteristic": productCharacteristics,
                        "relatedParty": productRelatedParty
                    },
                    "productOffering": {
                        "id": item.id,
                        "name": item.name,
                        "@type": "ProductOfferingRef"
                    },
                    "category": [{ name: "Data Plans", id: "dataplans" }]
                }
            ],
            "relatedParty": [
                {
                    "role": "customer",
                    "@type": "RelatedPartyOrPartyRole",
                    "partyOrPartyRole": {
                        "id": Page.loggedInUser.id,
                        "name": Page.loggedInUser.name,
                        "@type": "PartyRoleRef",
                        "@referredType": "Customer"
                    }
                }
            ]
        };

        if (Page.Variables.cartAPI) {
            Page.Variables.cartAPI.setInput('RequestBody', cartRequestBody);
            Page.Variables.cartAPI.invoke();
        } else {
            console.warn('cartAPI variable not found in Dashboard page');
        }



    }

};

Page.button3Click = function ($event, widget) {
    // Get the zipcode value from number2 input field
    var zipcodeValue = Page.Widgets.number2.datavalue;

    // Get reference to the message label
    var messageLabel = Page.Widgets.labelZipcodeMessage;
    Page.Widgets.containerNumberCheckSuccess.show = false;
    messageLabel.show = false;
    // Check if zipcode is empty, null, or undefined
    if (!zipcodeValue || zipcodeValue === null || zipcodeValue === undefined || zipcodeValue === '') {
        // Show error message in label
        messageLabel.caption = 'Please enter valid zipcode';
        messageLabel.class = 'text-sm text-danger';
        messageLabel.show = true;
        return;
    }

    // Convert to string for regex validation
    var zipcodeString = String(zipcodeValue);

    // Validate zipcode format: exactly 6 digits
    var zipcodePattern = /^\d{6}$/;

    if (!zipcodePattern.test(zipcodeString)) {
        // Show error message in label
        messageLabel.caption = 'Please enter valid zipcode';
        messageLabel.class = 'text-sm text-danger';
        messageLabel.show = true;
    } else {
        // Show success message in label
        Page.Widgets.containerNumberCheckSuccess.show = true;
        // messageLabel.caption = 'Service available in your area';
        // messageLabel.class = 'text-sm text-success';
        // messageLabel.show = true;
    }
};

Page.cartAPIonError = function (variable, data) {
    console.error('=== CART API ERROR ===');
    console.error('Error occurred while creating cart');
    console.error('Error data:', data);
    console.error('Error message:', data && data.message ? data.message : 'No message');
    console.error('Error status:', data && data.status ? data.status : 'No status');
    console.error('Full error object:', JSON.stringify(data, null, 2));

    // Log the request that failed
    var requestBody = variable.dataBinding && variable.dataBinding.find(function (binding) {
        return binding.target === 'RequestBody';
    });

    if (requestBody) {
        console.error('Request body that caused error:', JSON.stringify(requestBody.value, null, 2));
    }

    // Check for specific error types
    if (data && data.error) {
        console.error('Detailed error info:', data.error);
    }

    if (data && data.errors) {
        console.error('Validation errors:', data.errors);
    }

    console.error('=== CART API ERROR END ===');
}

Page.svGetCartByUserIdonBeforeUpdate = function (variable, inputData, options) {
    var userInfo = App.getLoggedInUserInfo();

    if (userInfo && userInfo.id) {
        inputData.userId = userInfo.id;
        variable.setInput('userId', userInfo.id);
    } else
        return;
};
Page.svGetCartByUserIdonSuccess = function (variable, data) {
    App.Variables.stvShoppingCartID.dataSet.dataValue = data.data.id;
    App.Variables.stvCartItems.dataSet = data && data.data[0] ? data.data[0] : "";

    // Trigger auto-selection after cart data is loaded
    Page.autoSelectListItem();
};


Page.sv_updateCartonSuccess = function (variable, data) {

    if (data) {
        App.Variables.wsGetCartByUserId.dataSet.data[0] = data;
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.id;
        App.Variables.stvCartItems.dataSet = data;
        var cartData = {
            cartId: data.id,
            userId: data.relatedParty && data.relatedParty[0] ? data.relatedParty[0].partyOrPartyRole.id : null,
            plans: data.cartItem || []
        };

    }
};

Page.cartAPIonErrorHandler = function (variable, data) {
    console.error('=== CART API ERROR ===');
    console.error('Error occurred while creating cart');
    console.error('Error data:', data);
    console.error('Error message:', data && data.message ? data.message : 'No message');
    console.error('Error status:', data && data.status ? data.status : 'No status');
    console.error('Full error object:', JSON.stringify(data, null, 2));

    var requestBody = variable.dataBinding && variable.dataBinding.find(function (binding) {
        return binding.target === 'RequestBody';
    });

    if (requestBody) {
        console.error('Request body that caused error:', JSON.stringify(requestBody.value, null, 2));
    }

    if (data && data.error) {
        console.error('Detailed error info:', data.error);
    }

    if (data && data.errors) {
        console.error('Validation errors:', data.errors);
    }

    console.error('=== CART API ERROR END ===');
}
