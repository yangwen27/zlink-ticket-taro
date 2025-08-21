import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View, Text } from '@tarojs/components'

export default class CustomBar extends Component {
  constructor(props) {
    super(props)
    this.state = {
      height: 10,
      screenWidth: 411,
      capsule: {
        bottom: 38,
        height: 32,
        left: 314,
        right: 401,
        top: 0,
        width: 58
      }
    }
  }
  componentDidMount() {
    const info = Taro.getSystemInfoSync()
     this.setState({
       height: info.statusBarHeight || 10,
       screenWidth: info.screenWidth || 411
     })
    if (process.env.TARO_ENV!='h5') {
      const capsule = Taro.getMenuButtonBoundingClientRect()
      this.setState({
        capsule: capsule,
      })
    }
  }
  static options = {
    addGlobalClass: true
  }
  onBack = (e) => {
    e.stopPropagation()
    if (this.props.onBack) {
      this.props.onBack()
    } else {
      Taro.navigateBack({ delta: 1 })
    }
  }
  goHome = (e) => {
    e.stopPropagation()
    Taro.navigateTo({
      url: '/pages/index/index',
      fail: () => {
        Taro.switchTab({ url: '/pages/index/index' })
      }
    })
  }
  render() {
    let { height, capsule, screenWidth } = this.state
    let { title, isBack, showHome } = this.props
     let sheight = capsule.bottom + capsule.top - height
     if (process.env.TARO_ENV=='h5') {
       sheight += 10
     }
     if(process.env.TARO_ENV=='tt'){
      return <View></View>
     }
    return (
      <View>
        <View className='cu-custom bg-cyan ' style={{ height: sheight + 'px', zIndex: 1111 }}>
          <View
            className='fixed cu-bar  bg-cyan'
            style={{
              paddingTop: (process.env.TARO_ENV == 'h5' ? 0 : height) + 'px',
              height: sheight + 'px'
            }}>
            {isBack && !showHome && (
              <View className='action' onClick={this.onBack}>
                {process.env.TARO_ENV == 'swan' ? (
                  <Text onClick={this.onBack} style={{ paddingLeft: '14px' }}>
                    返回
                  </Text>
                ) : (
                  <Text className='cuIcon-back'>返回</Text>
                )}
              </View>
            )}
            {!isBack && showHome && (
              <View className='action' onClick={this.goHome}>
                <View className=' padding-sm round line-white shadow'>
                  <Text className='cuIcon-homefill lg'></Text>
                </View>
              </View>
            )}
            {isBack && showHome && (
              <View
                className='action border-custom'
                style={{
                  width: capsule.width + 'px',
                  height: capsule.height + 'px',
                  marginLeft: 'calc(' + screenWidth + 'px-' + capsule.right + 'px)'
                }}>
                {process.env.TARO_ENV == 'swan' ? (
                  <Text onClick={this.onBack} style={{ paddingLeft: '14px' }}></Text>
                ) : (
                  <Text className='cuIcon-back' onClick={this.onBack}></Text>
                )}
                <Text className='margin-left cuIcon-homefill' onClick={this.goHome}></Text>
              </View>
            )}
            <View className='content' style={{ top: height + 'px' }}>
              <View>{title || '首页'}</View>
            </View>
          </View>
        </View>
      </View>
    )
  }
}
