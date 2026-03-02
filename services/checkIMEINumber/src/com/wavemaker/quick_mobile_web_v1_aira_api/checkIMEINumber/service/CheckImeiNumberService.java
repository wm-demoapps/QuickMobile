package com.wavemaker.quick_mobile_web_v1_aira_api.checkIMEINumber.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.checkIMEINumber.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.checkIMEINumber.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.checkIMEINumber.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface CheckImeiNumberService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("POST /checkServiceQualification")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(RootRequest body);

}
