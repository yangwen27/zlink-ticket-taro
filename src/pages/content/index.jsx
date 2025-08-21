import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import PageFooter from '@components/pageFooter'
import { Navigator, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { contentCatUrl, fileUrl } from '@utils/apis'
import { request } from '@utils/request'
import './content.scss'

export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      list: []
    }
  }
  componentDidMount(){
    Taro.setNavigationBarTitle({ title: '攻略' })
  }
  componentDidShow() {
    this.resetData()
  }
  onPullDownRefresh() {
    this.resetData()
  }
  resetData() {
    this.setState(
      {
        list: []
      },
      this.loadData
    )
  }
  loadData() {
    Taro.showLoading({ title: '...' })
    request(contentCatUrl, {}, 'GET')
      .then((rsp) => {
          Taro.hideLoading()
        if (rsp.Code == 0) {
          this.setState({ list: rsp.Data })
        } else {
          Taro.showToast({ title: rsp.Msg || '获取数据失败', icon: 'none' })
        }
      })
      .catch(() => Taro.hideLoading())
  }
  render() {
    let { list} = this.state
    return (
      <View style={{ height: '100vh' }}>
        <CustomBar title='攻略'></CustomBar>
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card '>
            {list.map((v, index) => (
              <View
                key={v.ID}
                className='cu-item bg-img shadow-blur margin animation-slide-bottom'
                style={{
                  backgroundImage: `url(${fileUrl + v.PictureId})`,
                  animationDelay: `${index * 0.1}s`
                }}>
                <Navigator
                  url={`/pages/content/list?cid=${v.ID}&title=${v.Name}`}
                  hoverClass='none'
                  className=''>
                  <View className='cardTitle'>{v.Name}</View>
                </Navigator>
              </View>
            ))}
          </View>
        )}
        <PageFooter />
      </View>
    )
  }
}
