package com.wavemaker.quick_mobile_web_v1_aira_api.createOrder.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.createOrder.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.createOrder.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.createOrder.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface CreateOrderService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
    * @param Content_Type Content-Type (optional)
   * @return RootResponse
   */
  @RequestLine("POST /createOrder/order")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",
    "Content-Type: {Content_Type}"  })
  RootResponse invoke(RootRequest body, @Param("Content_Type") String Content_Type);

}
