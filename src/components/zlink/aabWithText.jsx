import { Image, Navigator, View} from '@tarojs/components'
import { serverUrl } from '@utils/apis'
import { goTo } from '@utils/util'
import React, { Component } from 'react'
import './quickmenus.scss'

export default class AABWithText extends Component {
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
      <View className='index-aabwithText'>
        {title && title.imgurl && (
          <View className='head-container'>
            <View className='head' style={{ backgroundImage: `url(${serverUrl + title.imgurl})` }}>
              <View className='text'>{title.text}</View>
            </View>
          </View>
        )}
        <View className='items padding'>
          {data && data.length > 0 && (
            <View
              onclick={() => {
                goTo(data[0].url)
              }}
              style={{ position: 'relative', display: 'block', flex: 1 }}
              className='one item text-center margin-bottom-sm'
            >
              <Image mode='widthFix' src={serverUrl + data[0].imgurl} />
              <View className='text'>{data[0].text}</View>
            </View>
          )}
          <View className='two'>
            {data && data.length > 1 && (
              <View
                onclick={() => {
                  goTo(data[1].url)
                }}
                style={{ position: 'relative', display: 'block', flex: 1 }}
                className='left item text-center margin-bottom-sm'
              >
                <Image mode='widthFix' src={serverUrl + data[1].imgurl} />
                <View className='text'>{data[1].text}</View>
              </View>
            )}
            <View className='right'>
              {data && data.length > 2 && (
                <View
                  onclick={() => {
                    goTo(data[2].url)
                  }}
                  style={{ position: 'relative', display: 'block' }}
                  className=' item text-center margin-bottom-sm'
                >
                  <Image mode='widthFix' src={serverUrl + data[2].imgurl} />
                  <View className='text'>{data[2].text}</View>
                </View>
              )}
              <View style={{ flex: 1 }}></View>
              {data && data.length > 3 && (
                <View
                  onclick={() => {
                    goTo(data[3].url)
                  }}
                  style={{ position: 'relative', display: 'block' }}
         
                  className=' item text-center margin-bottom-sm'
                >
                  <Image mode='widthFix' src={serverUrl + data[3].imgurl} />
                  <View className='text'>{data[3].text}</View>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    )
  }
}
