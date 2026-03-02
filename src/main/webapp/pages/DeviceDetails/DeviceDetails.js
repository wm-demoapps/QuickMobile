/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.activetabindex = 0;
Page.brandName = '';
Page.selectedColor = App.Variables.stvSelectedMobile.dataSet.color == '' || App.Variables.stvSelectedMobile.dataSet.color == undefined ? App.Variables.stvSelectedMobile.dataSet.defaultColor : App.Variables.stvSelectedMobile.dataSet.color;
Page.selectedStorage = App.Variables.stvSelectedMobile.dataSet.gb == '' || App.Variables.stvSelectedMobile.dataSet.gb == undefined ? App.Variables.stvSelectedMobile.dataSet.defaultGB : App.Variables.stvSelectedMobile.dataSet.gb;
Page.selectedColorIndex = 0;
Page.selectedStorageIndex = 0;
Page.loggedInUser;
// Helper function to get specification value by name
Page.getSpecValue = function (specName) {
    var data = Page.Variables.wsGetMobileDetails.dataSet.data;
    if (!data || !data[0] || !data[0].prodSpecCharValueUse) {
        return '';
    }
    var spec = data[0].prodSpecCharValueUse.find(function (item) {
        return item.name === specName;
    });
    if (spec && spec.productSpecCharacteristicValue && spec.productSpecCharacteristicValue[0]) {
        return spec.productSpecCharacteristicValue[0].value || '';
    }

    return '';
};



// Wishlist button click handler
Page.wishlist_btnTap = function ($event, widget) {
    var DialogService = App.getDependency('DialogService');

    if (!Page.selectedColor || !Page.selectedStorage) {
        DialogService.alert('Please select both color and storage options', 'Selection Required');
        return;
    }

    var productData = Page.Variables.wsGetMobileDetails.dataSet;
    if (productData && productData[0]) {
        var productName = productData[0].name || 'Product';
        DialogService.alert('Added ' + productName + ' (' + Page.selectedColor + ', ' + Page.selectedStorage + ') to wishlist', 'Wishlist');
    }
};

// Add to cart button click handler
Page.addcart_btnTap = function ($event, widget) {
    debugger
    //App.Variables.stvShoppingCartID.dataSet.dataValue = 'cda46e7ffa074615b22cbe52c';
    //App.Variables.stvEditMobileId.dataSet.dataValue = 'apple-iphone-16-black-128gb';
    Page.loggedInUser = Page.getUserInfo();
    if (App.Variables.wsGetCartByUserId.dataSet != undefined && App.Variables.wsGetCartByUserId.dataSet.data != undefined && App.Variables.wsGetCartByUserId.dataSet.data.length > 0) {
        App.Variables.stvShoppingCartID.dataSet.dataValue = App.Variables.wsGetCartByUserId.dataSet.data[0].id;
    } else {
        App.Variables.wsGetCartByUserId.invoke();


    }
    debugger;
    if (App.Variables.stvShoppingCartID.dataSet.dataValue == undefined || App.Variables.stvShoppingCartID.dataSet.dataValue == "") {
        Page.Variables.wsCreateCart.invoke();
    } else {
        debugger;

        Page.Variables.wsGetCartByID.invoke();
        //Page.Variables.wsUpdateCart.invoke();
    }

};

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
    App.Variables.stvFromPageToCart.dataSet.dataValue = "DeviceDetails";

    fetch("https://unpkg.com/color-name-list@9.26.1/dist/colornames.json")
        .then(response => response.json())
        .then(data => {
            Page.colorList = data;
            //console.log("Color list loaded:", Prefab.colorList);
        })
        .catch(error => {
            console.error("Failed to load color list:", error)
        });

};

Page.wsGetBrandsonSuccess = function (variable, data) {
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
    var firstFiveBrands = uniqueBrands.slice(0, 4);

    // Assign to stvBrands model variable
    Page.Variables.stvBrands.dataSet = firstFiveBrands;
    var index = Page.Variables.stvBrands.dataSet.findIndex(function (item) {
        return item == App.Variables.DeviceDetailsBreadCramp.dataSet[2].label;
    })
    debugger;
    Page.activetabindex = index;

};

Page.wsGetMobileDetailsonSuccess = function (variable, data) {
    if (data.data.length == 0) {
        //product un available
    }
    Page.Widgets.btn_add_cart.disabled = false;

    debugger;
    App.Variables.stvSelectedMobile.dataSet.mobileName = data.data[0].name;

    // Process images
    var images = data.data[0].attachment.filter(function (item) {
        return item.name != 'productimage' && item.name != 'brandlogo'
    });
    Page.Variables.stvProductImages.dataSet = images;

    Page.Variables.stvColorOptions.dataSet =
        (data?.data?.[0]?.productSpecification?.productSpecCharacteristic ?? [])
            .filter(spec => spec?.name === "Color")
            .flatMap(spec =>
                (spec?.productSpecCharacteristicValue ?? []).map(item => {
                    const colorValue = item?.value ?? "";

                    const hex =
                        Page.colorList?.find(
                            c =>
                                c?.name?.toLowerCase() === colorValue.toLowerCase()
                        )?.hex ?? "#000000";

                    return {
                        color: colorValue,
                        hexaCode: hex
                    };
                })
            );

    // storage
    Page.Variables.stvStorageOptions.dataSet = data.data[0].productSpecification.productSpecCharacteristic
        .filter(spec => spec.name === "Storage")
        .flatMap(spec =>
            spec.productSpecCharacteristicValue.map(item => ({
                displayValue: item.value,
                dataValue: item.value
            }))
        );

    if (data && data.data && data.data[0] && data.data[0].prodSpecCharValueUse) {
        Page.Variables.stvProdCharecterstic.dataSet = data.data[0].prodSpecCharValueUse;
    }


};
Page.stvColorOptionsList1Select = function (widget, $data) {
    App.Variables.stvSelectedMobile.dataSet.defaultColor = $data.color;
    App.Variables.stvSelectedMobile.dataSet.color = $data.color;
    App.Variables.stvEditMobileId.dataSet.dataValue = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    Page.selectedColor = $data.color;
    debugger;

};
Page.stvColorOptionsList1Beforedatarender = function (widget, $data) {
    debugger;
    Page.selectedColorIndex = Page.Variables.stvColorOptions.dataSet.findIndex(function (item) {
        return item.color == Page.selectedColor;
    })
    Page.Widgets.stvColorOptionsList1.selecteditem = Page.selectedColorIndex;
};
Page.stvColorOptionsList1Render = function (widget, $data) {
    Page.selectedColorIndex = Page.Variables.stvColorOptions.dataSet.findIndex(function (item) {
        return item.color == Page.selectedColor;
    })
    Page.Widgets.stvColorOptionsList1.selecteditem = Page.selectedColorIndex;

};
Page.stvStorageOptionsList1Select = function (widget, $data) {
    App.Variables.stvSelectedMobile.dataSet.defaultGB = $data.displayValue;
    App.Variables.stvEditMobileId.dataSet.dataValue = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    Page.selectedStorage = $data.displayValue;
    debugger;

};
Page.stvStorageOptionsList1Render = function (widget, $data) {
    Page.selectedStorageIndex = Page.Variables.stvStorageOptions.dataSet.findIndex(function (item) {
        return item.displayValue == Page.selectedStorage;
    })
    Page.Widgets.stvStorageOptionsList1.selecteditem = Page.selectedStorageIndex;
};

Page.wsGetCartByIDonSuccess = function (variable, data) {
    // TODO: Add your success handling logic here
    console.log('Cart data retrieved successfully:', data);
    debugger;
    Page.Variables.stvUpdateCartItem.dataSet = data.data.cartItem;
    debugger;
    Page.Variables.wsUpdateCart.invoke();


}; Page.wsCreateCartonSuccess = function (variable, data) {
    debugger;
    App.Variables.stvShoppingCartID.dataSet.dataValue = data.data.id;
    App.Variables.stvCartItems.dataSet = data.data.cartItem;
    App.Variables.wsGetCartByUserId.dataSet.data[0] = data.data;
    Page.Widgets.btn_add_cart.disabled = true;
    App.Variables.stvEditMobileId.dataSet.dataValue = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    App.Variables.wsGetCartByUserId.invoke();
    //App.Actions.gotoPage_ShoppingCart.navigate();


}; Page.wsCreateCartonBeforeUpdate = function (variable, inputData, options) {
    debugger;
    inputData.RequestBody = JSON.parse(inputData.RequestBody);
    inputData.RequestBody.cartItem = [];

    Page.Variables.stvCartItem.dataSet.id = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    Page.Variables.stvCartItem.dataSet.product.name = Page.Variables.wsGetMobileDetails.dataSet.data[0].name;
    Page.convertProdCharacteristics();
    Page.Variables.stvCartItem.dataSet.product.productCharacteristic = Page.Variables.stvCartProdCharecterstics.dataSet;
    Page.Variables.stvCartItem.dataSet.productOffering.id = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    Page.Variables.stvCartItem.dataSet.productOffering.name = Page.Variables.wsGetMobileDetails.dataSet.data[0].name;

    //Update User data
    Page.Variables.stvCartItem.dataSet.product.relatedParty[0].partyOrPartyRole.id = Page.loggedInUser.id;
    Page.Variables.stvCartItem.dataSet.product.relatedParty[0].partyOrPartyRole.name = Page.loggedInUser.name;

    inputData.RequestBody.cartItem.push(Page.Variables.stvCartItem.dataSet);

    //Update User data
    inputData.RequestBody.relatedParty[0].partyOrPartyRole.id = Page.loggedInUser.id;
    inputData.RequestBody.relatedParty[0].partyOrPartyRole.name = Page.loggedInUser.name;
    //return false;
};

Page.convertProdCharacteristics = function () {
    var sourceData = Page.Variables.stvProdCharecterstic.dataSet;

    if (!sourceData || sourceData.length === 0) {
        console.warn('No data available in stvProdCharecterstic variable');
        return;
    }

    var transformedData = sourceData.map(function (item) {
        var value = '';

        if (item.productSpecCharacteristicValue &&
            item.productSpecCharacteristicValue.length > 0 &&
            item.productSpecCharacteristicValue[0].value) {
            value = item.productSpecCharacteristicValue[0].value;
        }

        return {
            name: item.name || '',
            valueType: 'string',
            value: value,
            '@type': 'StringCharacteristic'
        };
    });

    Page.Variables.stvCartProdCharecterstics.dataSet = transformedData;
}

Page.removeCartItem = function (productOfferingId) {
    debugger;
    if (!productOfferingId) {
        console.warn('Product offering ID is required to remove cart item');
        return;
    }

    var currentCartItems = Page.Variables.stvUpdateCartItem.dataSet;

    if (!currentCartItems || currentCartItems.length === 0) {
        console.warn('No cart items available in stvUpdateCartItem');
        return;
    }

    var filteredCartItems = _.filter(currentCartItems, function (item) {
        return item.productOffering && item.productOffering.id !== productOfferingId;
    });

    Page.Variables.stvUpdateCartItem.dataSet = filteredCartItems;

    console.log('Cart item removed. Remaining items:', filteredCartItems.length);
}

Page.updateCartItemIndividual = function () {
    debugger;
    var mobileData = Page.Variables.wsGetMobileDetails.dataSet;

    if (!mobileData || !mobileData.data || !mobileData.data[0]) {
        console.error("wsGetMobileDetails data not available");
        return;
    }

    var deviceData = mobileData.data[0];
    var colorSpec = deviceData.productSpecification.productSpecCharacteristic.find(function (spec) {
        return spec.name === "Color";
    });
    var selectedColor = Page.Variables.stvSelectedMobile.dataSet.defaultColor || (colorSpec && colorSpec.productSpecCharacteristicValue[0] && colorSpec.productSpecCharacteristicValue[0].value);

    var priceData = deviceData.productOfferingPrice && deviceData.productOfferingPrice[0];
    var priceValue = priceData && priceData.price && priceData.price.taxIncludedAmount && priceData.price.taxIncludedAmount.value || ((priceData.price.value)) || 0;
    var priceUnit = priceData && priceData.price && priceData.price.taxIncludedAmount && priceData.price.taxIncludedAmount.unit || ((priceData.price.unit)) || "USD";
    Page.convertProdCharacteristics();
    //Page.Variables.stvCartProdCharecterstics.dataSet = Page.convertProdCharacteristics();
    Page.Variables.stvupdateCartitemIndividual.setData({
        itemTerm: [],
        note: [{
            date: moment().toISOString(),
            author: "System",
            "@type": "Note",
            id: "1",
            text: "Added from device details"
        }],
        product: {
            "@type": "Product",
            productCharacteristic: Page.Variables.stvCartProdCharecterstics.dataSet,
            name: deviceData.name,
            relatedParty: App.Variables.wsGetCartByUserId.dataSet.data[0].relatedParty
        },
        category: deviceData.category,
        quantity: "1",
        productOffering: {
            "@type": "ProductOfferingRef",
            name: deviceData.name,
            id: deviceData.id
        },
        "@type": "CartItem",
        itemTotalPrice: [{
            "@type": "CartPrice",
            price: {
                "@type": "Price",
                taxIncludedAmount: {
                    unit: priceUnit,
                    value: priceValue
                },
                dutyFreeAmount: {
                    unit: priceUnit,
                    value: priceValue
                }
            },
            priceType: "oneTime",
            description: "oneTime",
            recurringChargePeriod: ""
        }],
        action: "add",
        itemPrice: [{
            "@type": "CartPrice",
            price: {
                "@type": "Price",
                taxIncludedAmount: {
                    unit: priceUnit,
                    value: priceValue
                },
                dutyFreeAmount: {
                    unit: priceUnit,
                    value: priceValue
                }
            },
            priceType: "oneTime",
            description: "oneTime",
            productOfferingPrice: {
                "@referredType": "ProductOfferingPrice",
                "@type": "ProductOfferingPriceRef",
                name: priceData && priceData.name || "",
                id: priceData && priceData.id || "",
                href: ""
            },
            recurringChargePeriod: ""
        }],
        id: deviceData.id,
        status: "active"
    });
}

Page.pushCartItemToList = function () {
    var individualItem = Page.Variables.stvupdateCartitemIndividual.dataSet;

    if (!individualItem) {
        console.warn('stvupdateCartitemIndividual is empty or null');
        return;
    }

    if (!Page.Variables.stvUpdateCartItem.dataSet) {
        Page.Variables.stvUpdateCartItem.dataSet = [];
    }

    Page.Variables.stvUpdateCartItem.dataSet.push(individualItem);
    console.log('Cart item added to list. Total items:', Page.Variables.stvUpdateCartItem.dataSet.length);
}

Page.updateCartItemTotalPrice = function () {
    var cartItems = Page.Variables.stvUpdateCartItem.dataSet;

    if (!cartItems || !Array.isArray(cartItems)) {
        console.warn('stvUpdateCartItem.dataSet is not available or not an array');
        Page.Variables.stvUpdateCartTotalPrice.dataSet = [];
        return;
    }

    var cartPriceArray = cartItems.map(function (cartItem) {
        var itemPriceValue = 0;

        if (cartItem.itemPrice && Array.isArray(cartItem.itemPrice) && cartItem.itemPrice.length > 0) {
            var firstItemPrice = cartItem.itemPrice[0];
            if (firstItemPrice.price && firstItemPrice.price.taxIncludedAmount) {
                itemPriceValue = firstItemPrice.price.taxIncludedAmount.value;
            }
        }

        return {
            "@type": "CartPrice",
            "price": {
                "@type": "Price",
                "taxIncludedAmount": {
                    "unit": "USD",
                    "value": itemPriceValue
                },
                "dutyFreeAmount": {
                    "unit": "USD",
                    "value": itemPriceValue
                }
            },
            "priceType": "oneTime",
            "description": "oneTime",
            "recurringChargePeriod": ""
        };
    });

    Page.Variables.stvUpdateCartTotalPrice.dataSet = cartPriceArray;
}; Page.wsUpdateCartonBeforeUpdate = function (variable, inputData, options) {

    debugger;
    for (var k = 0; k < Page.Variables.stvUpdateCartItem.dataSet.length; k++) {
        if (Page.Variables.stvUpdateCartItem.dataSet[k].category != undefined && Page.Variables.stvUpdateCartItem.dataSet[k].category[0].name.toLowerCase() == 'Smartphones'.toLowerCase()) {
            App.Variables.stvEditMobileId.dataSet.dataValue = Page.Variables.stvUpdateCartItem.dataSet[k].productOffering.id
            Page.removeCartItem(App.Variables.stvEditMobileId.dataSet.dataValue);
        }

    }
    Page.updateCartItemIndividual();
    Page.pushCartItemToList();
    Page.updateCartItemTotalPrice();
    var RequestBody = JSON.parse(inputData.RequestBody);
    RequestBody.updateDate = Page.getCurrentDateFormatted();
    RequestBody.cartItem = Page.Variables.stvUpdateCartItem.dataSet;
    RequestBody.cartTotalPrice = Page.Variables.stvUpdateCartTotalPrice.dataSet;
    RequestBody.relatedParty = App.Variables.wsGetCartByUserId.dataSet.data[0].relatedParty;
    RequestBody.id = App.Variables.stvShoppingCartID.dataSet.dataValue;
    RequestBody.updateDate = new Date().toString();
    inputData.id = App.Variables.stvShoppingCartID.dataSet.dataValue;
    inputData.RequestBody = JSON.stringify(RequestBody);
    debugger;
    //return false;
}; Page.wsUpdateCartonSuccess = function (variable, data) {
    debugger;
    App.Variables.stvShoppingCartID.dataSet.dataValue = data.id;
    App.Variables.stvCartItems.dataSet = data.cartItem;
    App.Variables.wsGetCartByUserId.dataSet.data[0] = data;
    Page.Widgets.btn_add_cart.disabled = true;
    App.Variables.stvEditMobileId.dataSet.dataValue = Page.Variables.wsGetMobileDetails.dataSet.data[0].id;
    //App.Actions.gotoPage_ShoppingCart.navigate();
    App.Variables.wsGetCartByUserId.invoke();
};

Page.getCurrentDateFormatted = function () {
    var currentDate = new Date();
    return currentDate.toString();
}; Page.wsGetCartByIDonBeforeUpdate = function (variable, inputData, options) {
    debugger;
    inputData.cartId = App.Variables.stvShoppingCartID.dataSet.dataValue;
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
};
Page.button7Click = function ($event, widget, item, currentItemWidgets) {
    debugger;
};
Page.btn_add_cartClick = function ($event, widget) {
    Page.addcart_btnTap($event, widget);
}; Page.wsGetMobileDetailsonBeforeUpdate = function (variable, inputData, options) {
    debugger;
    if (inputData.modelName == undefined || inputData.color == undefined || inputData.gb == undefined) {
        return false;
    }
};
Page.stvProductImagesList1Click = function ($event, widget) {
    debugger;
    var href = Page.Widgets.picture1.picturesource;
    Page.Widgets.picture1.picturesource = widget.item.href;
    //widget.item.href = href;
};
