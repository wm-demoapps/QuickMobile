package com.wavemaker.quick_mobile_web_v1_aira_api.updateCartById.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.updateCartById.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.updateCartById.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.updateCartById.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface UpdateCartByIdService {

  /**
   * 
   * 
    * @param shoppingCartId  (required)
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("PUT /shoppingcartcrud/{shoppingCartId}")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(@Param("shoppingCartId") String shoppingCartId, RootRequest body);

}
