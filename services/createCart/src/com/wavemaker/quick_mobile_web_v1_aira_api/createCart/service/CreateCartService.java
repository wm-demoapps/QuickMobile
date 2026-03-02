package com.wavemaker.quick_mobile_web_v1_aira_api.createCart.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.createCart.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.createCart.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.createCart.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface CreateCartService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("POST /createCart/cart")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(RootRequest body);

}
