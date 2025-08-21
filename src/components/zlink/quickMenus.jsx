import { Image, Navigator, View } from '@tarojs/components'
import { serverUrl } from '@utils/apis'
import { goTo } from '@utils/util'
import React, { Component } from 'react'
import './quickmenus.scss'

export default class QuickMenus extends Component {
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
    let d1 = data.filter((v) => v.text !== '')
    return (
      <View className='index-QuickMenus padding'>
        {d1 &&
          d1.length > 0 &&
          d1.map((v) => (
            <View
              onClick={() => {
                goTo(v.url)
              }}
              key={v.url + v.imgurl}
              style={{ position: 'relative', display: 'block' }}
              className='item'
            >
              <Image className='img' src={serverUrl + v.imgurl} mode='widthFix' />
              <View className=' text-bold text-center'>{v.text}</View>
            </View>
          ))}
      </View>
    )
  }
}
