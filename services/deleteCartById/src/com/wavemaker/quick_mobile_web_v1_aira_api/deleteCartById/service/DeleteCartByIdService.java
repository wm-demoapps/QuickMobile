package com.wavemaker.quick_mobile_web_v1_aira_api.deleteCartById.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.deleteCartById.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.deleteCartById.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface DeleteCartByIdService {

  /**
   * 
   * 
    * @param id  (required)
   * @return RootResponse
   */
  @RequestLine("DELETE /shoppingcartcrud/{id}")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(@Param("id") String id);

}
