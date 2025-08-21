import { WebView, View } from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import React, { Component } from 'react'

export default class WebPage extends Component {
  render() {
    let { url } = getCurrentInstance().router.params
    return (
      <View style={{ height: '100vh' }} className='index'>
        {url && <WebView src={url} />}
        {!url && <View>无效的url地址</View>}
      </View>
    )
  }
}
