import { View, Swiper, SwiperItem, Navigator, Image } from '@tarojs/components'
import React, { Component } from 'react'
import { serverUrl } from '@utils/apis'
import { goTo } from '@utils/util'

export default class FullScreenSlider extends Component {
  static defaultProps = {
    configs: {}
  }
  constructor(args) {
    super(args)
    this.state = {}
  }
  static options = {
    addGlobalClass: true
  }
  render() {
    let { data } = this.props.configs
    return (
      <View className='index-FullScreenSlider'>
        {data && data.length > 0 && (
          <Swiper
            className='screen-swiper  round-dot index-screen-swiper'
            indicatorActiveColor='#0081ff'
            indicatorColor='#8799a3'
            indicatorDots
            circular
            autoplay
          >
            {data.map((v) => (
              <SwiperItem key={v.url + v.imgurl}>
                <View
                  onClick={() => {
                    goTo(v.url)
                  }}
                  style={{ position: 'relative', height: '100%', display: 'block' }}
                  className='swiper-item'
                >
                  <Image src={serverUrl + v.imgurl} mode='widthFix' />
                  <View
                    className='padding text-white text-bold text-cur'
                    style={{
                      position: 'absolute',
                      bottom: '0',
                      left: 0,
                      right: 0
                    }}
                  >
                    {v.text}
                  </View>
                </View>
              </SwiperItem>
            ))}
          </Swiper>
        )}
      </View>
    )
  }
}
