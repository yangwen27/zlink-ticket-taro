import { Image, Navigator, View, Text } from '@tarojs/components'
import { serverUrl } from '@utils/apis'
import { goTo } from '@utils/util'
import React, { Component } from 'react'
import './quickmenus.scss'

export default class FourItemWithText extends Component {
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
    let { data, title } = this.props.configs

    return (
      <View className='index-fourItemwithText'>
        {title && title.imgurl && (
          <View className='head-container'>
            <View className='head' style={{ backgroundImage: `url(${serverUrl + title.imgurl})` }}>
              <View className='text'>{title.text}</View>
            </View>
          </View>
        )}
        <View className='items padding'>
          {data &&
            data.length > 0 &&
            data.map((v) => (
              <View
                onClick={() => {
                  goTo(v.url)
                }}
                key={v.url + v.imgurl}
                style={{ position: 'relative', display: 'block' }}
                className='item text-center margin-bottom-sm'
              >
                <Image mode='scaleToFill' src={serverUrl + v.imgurl} />
                <View className='text'>{v.text}</View>
              </View>
            ))}
        </View>
      </View>
    )
  }
}
