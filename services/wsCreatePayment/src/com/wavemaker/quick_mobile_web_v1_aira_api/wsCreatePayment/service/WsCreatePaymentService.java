package com.wavemaker.quick_mobile_web_v1_aira_api.wsCreatePayment.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.wsCreatePayment.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsCreatePayment.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsCreatePayment.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface WsCreatePaymentService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("POST /createPayment/payment")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(RootRequest body);

}
