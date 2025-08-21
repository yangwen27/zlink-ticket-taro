import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View } from '@tarojs/components'

export default class PageFooter extends Component {
  static options = {
    addGlobalClass: true
  }
  render() {
    return (
      <View
        style={{ animationDelay: '0.8s' }}
        className='padding  text-grey text-center animation-fade'>
        {/* <View>众链票务系统</View>
            <View className='padding '>
                安全、便捷、快速
            </View>
            <View style={{paddingBottom:'60px'}}>
                PoweredBy:众链网络© zl771.cn
            </View> */}
      </View>
    )
  }
}
