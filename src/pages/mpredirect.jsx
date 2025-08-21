import { View } from '@tarojs/components';
import Taro, { getCurrentInstance, redirectTo, showToast } from '@tarojs/taro';
import { createAuthUrl, wxLoginUrl } from '@utils/apis';
import { request } from '@utils/request';
import React, { Component } from 'react';

class WxRedirect extends Component {
  constructor(args) {
    super(args);
    this.state = {
    };
  }
  componentDidMount() {
    Taro.showLoading({ title: '...' })
    let routeParams = getCurrentInstance().router.params;
    try {
      let ua = window.navigator.userAgent;
      if ( ua.toLowerCase().indexOf('micromessenger') == -1) {
         redirectTo({ url: '/pages/login' });
      } else {
        if (routeParams.code) {
          request(wxLoginUrl + routeParams.code, {},'GET')
            .then((rsp) => {
              if (rsp.Code == 0 && rsp.Data ) {
                if (routeParams.callback) {
                  Taro.redirectTo({ url: routeParams.callback })
                } else {
                  console.log('redirectTo :>> ', '/pages/index/index')
                  Taro.redirectTo({ url: '/pages/index/index' })
                }
              } else {
                redirectTo({ url: '/pages/login' })
              }
            })
            .catch((err) => {
              console.log('err :>> ', err)
              showToast({ title: '网络异常', icon: 'none' })
              setTimeout(() => {}, 2000)
            })
        } else {
          if (routeParams.url) {
            request(createAuthUrl, {
              ReturnUrl:
                window.location.origin + '/pages/mpredirect?callback=' + encodeURI(routeParams.url),
              EventKey: routeParams.state || 'zlink'
            })
              .then((rsp) => {
                if (rsp.Code == 0) {
                  window.location.href = rsp.Data
                } else {
                  Taro.showToast({
                    title: rsp.message || '网络异常',
                    icon: 'none'
                  })
                  setTimeout(() => {
                    Taro.switchTab({ url: '/pages/index/index' })
                  }, 2000)
                }
              })
              .catch((err) => {
                console.log('err :>> ', err)
                showToast({ title: '网络异常', icon: 'none' })
                setTimeout(() => {
                  Taro.switchTab({ url: '/pages/index/index' })
                }, 2000)
              })
          } else {
            showToast({ title: '请传入url参数？', icon: 'none' })
            setTimeout(() => {
               Taro.switchTab({ url: '/pages/index/index' })
            }, 2000)
          }
        }
      }
    } catch (e) {}
  }

  render() {
    let {  } = this.state;
    return (
      <View className='index-WxMpLogin'>
       页面跳转中
      </View>
    );
  }
}
export default WxRedirect;
