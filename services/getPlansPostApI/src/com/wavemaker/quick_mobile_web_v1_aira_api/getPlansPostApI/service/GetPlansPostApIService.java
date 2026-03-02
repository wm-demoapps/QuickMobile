package com.wavemaker.quick_mobile_web_v1_aira_api.getPlansPostApI.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.getPlansPostApI.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.getPlansPostApI.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.getPlansPostApI.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface GetPlansPostApIService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
    * @param Content_Type Content-Type (optional)
   * @return RootResponse
   */
  @RequestLine("POST /getPlansPostApI/plansdata")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",
    "Content-Type: {Content_Type}"  })
  RootResponse invoke(RootRequest body, @Param("Content_Type") String Content_Type);

}
