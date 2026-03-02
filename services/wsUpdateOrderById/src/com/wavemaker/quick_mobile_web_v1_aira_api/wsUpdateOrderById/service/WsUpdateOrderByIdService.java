package com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdateOrderById.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdateOrderById.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdateOrderById.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.wsUpdateOrderById.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface WsUpdateOrderByIdService {

  /**
   * 
   * 
    * @param id  (required)
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("PUT /productorder/{id}")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(@Param("id") String id, RootRequest body);

}
