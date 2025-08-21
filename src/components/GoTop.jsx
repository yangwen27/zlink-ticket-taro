import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View } from '@tarojs/components'

export default class GoTop extends Component {
  static options = {
    addGlobalClass: true
  }
  toTop = (e) => {
    e.stopPropagation()
    Taro.pageScrollTo({
      scrollTop: 0,
      duration: 300
    })
  }
  render() {
    return process.env.TARO_ENV == 'h5' ? (
      <View
        onClick={this.toTop}
        style={{
          zIndex: 1025,
          position: 'sticky',
          bottom: '60px',
          right: '10px',
          width: '32px',
          height: '32px',
          lineHeight: '32px',
          float: 'right'
        }}
        className='bg-cyan text-center padding-sm round  light '>
        <View className='cuIcon-top lg'> </View>
      </View>
    ) : (
      <View
        style={{ zIndex: 1025, bottom: '96px' }}
        onClick={this.toTop}
        className='float-rb-btn padding round bg-cyan light text-center go-top'>
        <View className='cuIcon-top lg'> </View>
      </View>
    )
  }
}
