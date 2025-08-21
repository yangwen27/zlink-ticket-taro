import { Image, Navigator, View } from '@tarojs/components'
import { serverUrl } from '@utils/apis'
import { goTo } from '@utils/util'
import React, { Component } from 'react'
import './quickmenus.scss'

export default class OnePic extends Component {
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
      <View className='index-onepic padding'>
        {data &&
          data.length > 0 &&
          data.map((v) => (
            <View
              onClick={() => goTo(v.url)}
              key={v.url + v.imgurl}
              style={{ position: 'relative', display: 'block', flex: 1 }}
              className=' text-center '
            >
              <Image mode='widthFix' src={serverUrl + v.imgurl} />
            </View>
          ))}
      </View>
    )
  }
}
