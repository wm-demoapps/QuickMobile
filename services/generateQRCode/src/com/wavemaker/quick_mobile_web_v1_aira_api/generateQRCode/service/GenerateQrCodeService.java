package com.wavemaker.quick_mobile_web_v1_aira_api.generateQRCode.service;


import com.wavemaker.quick_mobile_web_v1_aira_api.generateQRCode.model.*;
import com.wavemaker.quick_mobile_web_v1_aira_api.generateQRCode.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface GenerateQrCodeService {

  /**
   * 
   * 
   * @return RootResponse
   */
  @RequestLine("POST /generate")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke();

}
