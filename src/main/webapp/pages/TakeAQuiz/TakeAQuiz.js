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

Page.convertMonthsToDays = function (planName) {
    if (!planName) {
        return '30 Days';
    }

    // Extract month number from various formats:
    // "5GB-3month", "5GB/3mon", "3month", "3months", "3-month"
    var monthMatch = planName.match(/(\d+)\s*-?\s*month/i);

    if (monthMatch && monthMatch[1]) {
        var months = parseInt(monthMatch[1], 10);
        var days = months * 30;
        return days + ' Days';
    }

    // If no month pattern found, return default
    return '30 Days';
};

Page.button4Click = function ($event, widget) {
    if (Page.Widgets.wizard2.currentStepIndex == 1) {
        Page.Widgets.wizard2.prev();
    }
    Page.Widgets.labelsteptwo.caption = '1/2';
};

Page.button5Click = function ($event, widget, item, currentItemWidgets) {
    console.log('button5Click called', { item: item });

    // Store selected plan ID
    Page.Variables.selectedPlanId.dataSet = item.id;

    // Get cart ID from App variable (loaded on app startup)
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data;
    var cartId = cartData && cartData[0] && cartData[0].id;

    console.log('Cart ID from App variable:', cartId);

    if (!cartId) {
        console.error('No cart ID available. Cart may not be loaded yet.');
        return;
    }

    // Get existing cart items and filter out old DATA plans
    var existingCartItems = (cartData[0].cartItem || []).filter(function (cartItem) {
        return cartItem.category[0].name !== 'Data Plans';
    });

    console.log('Existing cart items after filtering:', existingCartItems);

    // Build new cart item from selected plan
    var newCartItem = {
        action: "add",
        quantity: "1",
        status: "active",
        "@type": "CartItem",
        product: {
            "@type": "Product",
            name: item.name
        },
        category: [{
            name: "Data Plans",
            id: "dataplans"
        }],
        productOffering: {
            "@type": "ProductOffering",
            name: item.name,
            id: item.id
        },
        itemPrice: item.productOfferingPrice || [],
        itemTotalPrice: item.productOfferingPrice || [],
        itemTerm: item.itemTerm || []
    };

    // Combine filtered items with new item
    var updatedCartItems = existingCartItems.concat([newCartItem]);

    // Build complete update payload with all cart fields
    var updatePayload = {
        "@type": cartData[0]["@type"],
        id: cartId,
        href: cartData[0].href,
        name: cartData[0].name,
        description: cartData[0].description,
        creationDate: cartData[0].creationDate,
        validFor: cartData[0].validFor,
        status: cartData[0].status,
        relatedParty: cartData[0].relatedParty,
        cartItem: updatedCartItems
    };

    console.log('Update payload:', updatePayload);

    // Update cart using page variable
    Page.Variables.sv_updateCart.setInput('shoppingCartId', cartId);
    Page.Variables.sv_updateCart.setInput('RequestBody', updatePayload);
    Page.Variables.sv_updateCart.invoke();
}

Page.sv_updateCartonSuccess = function (variable, data) {
    console.log('Cart updated successfully:', data);

    // Refresh the App-level cart data
    App.Variables.wsGetCartByUserId.invoke();

    // Update App-level cart items
    if (data && data.cartItem) {
        App.Variables.stvCartItems.dataSet = data.cartItem;
    }

    // Show the bottom sheet drawer
    if (Page.Widgets.containerMiniCart) {
        Page.Widgets.containerMiniCart.show = true;
    }

    // Store in sessionStorage
    var sessionCartData = {
        plans: data.cartItem ? data.cartItem.filter(function (item) {
            return item.category && item.category[0] && item.category[0].name === 'Data Plans';
        }).map(function (item) {
            return item.productOffering;
        }) : [],
        userId: App.Variables.loggedInUser.dataSet.id
    };
    sessionStorage.setItem('cartData', JSON.stringify(sessionCartData));

    // Dispatch event
    window.dispatchEvent(new CustomEvent('cartDataChanged', {
        detail: sessionCartData
    }));
}

Page.button5Click = function ($event, widget, item, currentItemWidgets) {
    console.log('button5Click called', { item: item });

    // Store selected plan ID
    Page.Variables.selectedPlanId.dataSet = item.id;

    // Get cart ID from App variable (loaded on app startup)
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data;
    var cart = cartData && cartData[0];
    var cartId = cart && cart.id;

    console.log('Cart ID from App variable:', cartId);
    console.log('Cart has cartItem?:', cart && cart.cartItem ? 'YES' : 'NO');
    console.log('Cart cartItem length:', cart && cart.cartItem ? cart.cartItem.length : 0);
    console.log('Full cart object:', cart);

    if (!cartId) {
        console.error('No cart ID available. Cart may not be loaded yet.');
        return;
    }

    // Get existing cart items and filter out old DATA plans
    // FIXED: Safely access cartItem with proper null checks
    var existingCartItems = [];
    if (cart && cart.cartItem && Array.isArray(cart.cartItem)) {
        existingCartItems = cart.cartItem.filter(function (cartItem) {
            return cartItem.category && cartItem.category[0] && cartItem.category[0].name !== 'Data Plans';
        });
    }

    console.log('Existing cart items after filtering:', existingCartItems);

    // Build new cart item from selected plan
    var newCartItem = {
        action: "add",
        quantity: "1",
        status: "active",
        "@type": "CartItem",
        product: {
            "@type": "Product",
            name: item.name
        },
        category: [{
            name: "Data Plans",
            id: "dataplans"
        }],
        productOffering: {
            "@type": "ProductOffering",
            name: item.name,
            id: item.id
        },
        itemPrice: item.productOfferingPrice || [],
        itemTotalPrice: item.productOfferingPrice || [],
        itemTerm: item.itemTerm || []
    };

    // Combine filtered items with new item
    var updatedCartItems = existingCartItems.concat([newCartItem]);

    // Build complete update payload with all cart fields
    var updatePayload = {
        "@type": cart["@type"] || "ShoppingCart",
        id: cartId,
        href: cart.href || "",
        name: cart.name || "",
        description: cart.description || "",
        creationDate: cart.creationDate || "",
        validFor: cart.validFor || {},
        status: cart.status || "active",
        relatedParty: cart.relatedParty || [],
        cartItem: updatedCartItems
    };

    console.log('Update payload:', updatePayload);

    // Update cart using page variable
    Page.Variables.sv_updateCart.setInput('shoppingCartId', cartId);
    Page.Variables.sv_updateCart.setInput('RequestBody', updatePayload);
    Page.Variables.sv_updateCart.invoke();
};

Page.wizardstep2Load = function (widget, stepIndex) {
    Page.Widgets.labelsteptwo.caption = `${stepIndex + 1}/2`;
};
