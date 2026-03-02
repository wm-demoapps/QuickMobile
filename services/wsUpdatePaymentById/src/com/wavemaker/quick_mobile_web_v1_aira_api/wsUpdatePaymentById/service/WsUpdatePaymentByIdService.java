package com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdatePaymentById.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdatePaymentById.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdatePaymentById.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdatePaymentById.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface WsUpdatePaymentByIdService {

  /**
   * 
   * 
    * @param id  (required)
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("PUT /payments/{id}")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(@Param("id") String id, RootRequest body);

}
