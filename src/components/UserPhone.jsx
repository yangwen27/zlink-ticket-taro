import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { Button } from '@tarojs/components'
import { request } from '@utils/request'
import { DecryptUrl } from '@utils/apis'

export default class UserPhone extends Component {
  constructor(prop) {
    super(prop)
  }
  static options = {
    addGlobalClass: true
  }
  onGetPhoneNumber = (e) => {
    console.log('e :>> ', e);
    if (e.detail.iv) {
      request(DecryptUrl, e.detail).then((rsp) => {
        if (rsp.Code == 0) {
          this.props.onData(rsp.Data.phoneNumber || rsp.Data.mobile)
        } else {
          Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        }
      })
    }else{
      Taro.showToast({title:  '未能获取手机号码，建议通过账号密码登录', icon: 'none' })
    }
  }
  render() {
    let { text } = this.props
    return (
      <Button
        className='cu-btn bg-green'
        openType='getPhoneNumber'
        onGetPhoneNumber={this.onGetPhoneNumber}>
        {text || '获取号码'}
      </Button>
    )
  }
}
