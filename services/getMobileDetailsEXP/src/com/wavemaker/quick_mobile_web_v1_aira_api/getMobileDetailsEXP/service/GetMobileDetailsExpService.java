package com.wavemaker.quick_mobile_web_v1_aira_api.getMobileDetailsEXP.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.getMobileDetailsEXP.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.getMobileDetailsEXP.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface GetMobileDetailsExpService {

  /**
   * 
   * 
    * @param modelName modelName (optional)
    * @param color color (optional)
    * @param gb gb (optional)
   * @return RootResponse
   */
  @RequestLine("GET /mobileDeviceDetails/mobileDetails?modelName={modelName}&color={color}&gb={gb}")
  @Headers({
    "Accept: application/json",  })
  RootResponse invoke(@Param("modelName") String modelName, @Param("color") String color, @Param("gb") String gb);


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
     *   <li>modelName - modelName (optional)</li>
     *   <li>color - color (optional)</li>
     *   <li>gb - gb (optional)</li>
     *   </ul>
     * @return RootResponse
     */
    @RequestLine("GET /mobileDeviceDetails/mobileDetails?modelName={modelName}&color={color}&gb={gb}")
    @Headers({
    "Accept: application/json",    })
    RootResponse invoke
    (@QueryMap(encoded=true)
    MultiValueMap<String, String> queryParams);

}
