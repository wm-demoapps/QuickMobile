package com.wavemaker.quick_mobile_web_v1_aira_api.getPaymentByUserIdWithProductOrder.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.getPaymentByUserIdWithProductOrder.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.getPaymentByUserIdWithProductOrder.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface GetPaymentByUserIdWithProductOrderService {

  /**
   * 
   * 
    * @param offset offset (optional)
    * @param limit limit (optional)
    * @param userId userId (optional)
    * @param url url (optional)
   * @return RootResponse
   */
  @RequestLine("GET /getPaymentUserId/paymentssDataWithImages?offset={offset}&limit={limit}&userId={userId}&url={url}")
  @Headers({
    "Accept: application/json",  })
  RootResponse invoke(@Param("offset") String offset, @Param("limit") String limit, @Param("userId") String userId, @Param("url") String url);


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
     *   <li>offset - offset (optional)</li>
     *   <li>limit - limit (optional)</li>
     *   <li>userId - userId (optional)</li>
     *   <li>url - url (optional)</li>
     *   </ul>
     * @return RootResponse
     */
    @RequestLine("GET /getPaymentUserId/paymentssDataWithImages?offset={offset}&limit={limit}&userId={userId}&url={url}")
    @Headers({
    "Accept: application/json",    })
    RootResponse invoke
    (@QueryMap(encoded=true)
    MultiValueMap<String, String> queryParams);

}
