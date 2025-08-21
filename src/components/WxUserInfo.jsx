import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { Button, Text, View } from '@tarojs/components'
import { request } from '@utils/request'
import { DecryptUrl } from '@utils/apis'

class UserInfo extends Component {
  constructor(prop) {
    super(prop)
    if (process.env.TARO_ENV == 'h5'){
    this.state = {
      canIUse: false
    }
    }else{
        this.state = {
          canIUse: Taro.canIUse('getUserInfo'),
          canPhoneIUse: Taro.canIUse('getPhoneNumber')
        }
    }
    
  }
  // componentDidMount(){
  //   console.log(
  //     'Taro.canIUse("getPhoneNumber") :>> ',
  //     Taro.canIUse('getPhoneNumber1'),
  //     Taro.canIUse('getUserInfo')
  //   )
  // }
  static options = {
    addGlobalClass: true
  }
  onGetUserInfo = (e) => {
    if (e.detail.iv) {
      request(DecryptUrl, e.detail).then((rsp) => {
        if (rsp.Code == 0) {
          this.props.onData(rsp.Data)
        } else {
          Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        }
      })
    }
  }
  getData = (e) => {
    e.stopPropagation()
    Taro.getUserProfile({
      desc:'获取公开信息以便注册账号',
      success: (res) => {
        console.log('res :>> ', res)
        request(DecryptUrl, { iv: res.iv, encryptedData: res.encryptedData }).then((rsp) => {
          if (rsp.Code == 0) {
            this.props.onData(rsp.Data)
          } else {
            Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
          }
        })
      },fail: (err) => {
        console.log('err :>> ', err)
         Taro.showToast({ title:  '无法获取到信息，请使用账号密码登录', icon: 'none' })
      }
    })
  }
  render() {
    let { text, btnClass, textIcon } = this.props
    if(process.env.TARO_ENV=='swan'){
      return (
        <Button className={btnClass} openType='getUserInfo' onGetUserInfo={this.onGetUserInfo}>
          <Text className={textIcon}></Text>
          {text}
          {this.props.children}
        </Button>
      )
    }
    if (process.env.TARO_ENV == 'tt' ) {
      if (!this.state.canPhoneIUse){
         return <View></View>
      }
      return <Button className={btnClass} onClick={this.getData}>
        <Text className={textIcon}></Text>
        {text}
        {this.props.children}
      </Button>
     
    }
    return this.state.canIUse ? (
      <Button className={btnClass} onClick={this.getData}>
        <Text className={textIcon}></Text>
        {text}
        {this.props.children}
      </Button>
    ) : (
      <Button className={btnClass} openType='getUserInfo' onGetUserInfo={this.onGetUserInfo}>
        <Text className={textIcon}></Text>
        {text}
        {this.props.children}
      </Button>
    )
  }
}
UserInfo.defaultProps = {
  btnClass: 'cu-btn bg-green',
  textIcon: '',
  text: '获取公开信息'
}
export default UserInfo
