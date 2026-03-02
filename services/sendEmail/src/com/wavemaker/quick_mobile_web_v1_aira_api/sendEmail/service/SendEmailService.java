package com.wavemaker.quick_mobile_web_v1_aira_api.sendEmail.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.sendEmail.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.sendEmail.model.RootRequest;
import com.wavemaker.quick_mobile_web_v1_aira_api.sendEmail.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface SendEmailService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("POST /notificationProcessor/notifyUser")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(RootRequest body);

}
