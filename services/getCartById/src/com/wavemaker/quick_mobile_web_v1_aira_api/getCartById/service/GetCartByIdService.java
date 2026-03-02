package com.wavemaker.quick_mobile_web_v1_aira_api.getCartById.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.getCartById.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.getCartById.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface GetCartByIdService {

  /**
   * 
   * 
    * @param cartId cartId (optional)
   * @return RootResponse
   */
  @RequestLine("GET /getCartByUser/cartDataWithOrderId?cartId={cartId}")
  @Headers({
    "Accept: application/json",  })
  RootResponse invoke(@Param("cartId") String cartId);


    /**
     * 
     * 
     * Note, this is equivalent to the other <code>invoke</code> method,
     * but with the query parameters collected into a single Map parameter. This
     * is convenient for services with optional query parameters, especially when
     * used with the {@link InvokeQueryParams} class that allows for
     * building up this map in a fluent style.
     * @param queryParams Map of query parameters as name-value pairs
     *   <p>The following elements may be specified in the query map:</p>
     *   <ul>
     *   <li>cartId - cartId (optional)</li>
     *   </ul>
     * @return RootResponse
     */
    @RequestLine("GET /getCartByUser/cartDataWithOrderId?cartId={cartId}")
    @Headers({
    "Accept: application/json",    })
    RootResponse invoke
    (@QueryMap(encoded=true)
    MultiValueMap<String, String> queryParams);

}
