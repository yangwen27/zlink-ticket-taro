import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Block, Navigator, Text, View, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { myUserUrl, fileUrl } from '@utils/apis'
import { request } from '@utils/request'

export default class MyUser extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      Count: 0,
      list: [],
      capsule: {
        bottom: 0,
        top: 0
      }
    }
  }
  componentDidMount() {
    const info = Taro.getSystemInfoSync()
      this.setState({ height: info.statusBarHeight||0 })
    if(process.env.TARO_ENV!='h5'){
      const capsule = Taro.getMenuButtonBoundingClientRect()
       this.setState({  capsule: capsule })
    }
    Taro.setNavigationBarTitle({ title: '推广的会员' })
  }
  componentDidShow() {
    this.resetData()
  }
  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        PageCount: 1,
        Count: 0,
        list: []
      },
      this.loadData
    )
  }
  loadData() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit
    }
    Taro.showLoading({ title: '...' })
    request(myUserUrl, req, 'POST', true).then((rsp) => {
      Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: this.state.list.concat(rsp.Data),
          Page: rsp.Page,
          PageCount: rsp.PageCount,
          Count: rsp.Count
        })
      } else {
        Taro.showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  onReachBottom() {
    this.loadData()
  }
  onPullDownRefresh() {
    this.resetData()
  }
  render() {
    let { list, Count, show2Top, capsule, height } = this.state

    return (
      <Block>
        <CustomBar showHome isBack title={`推广的会员(${Count}人)`} />
        <View style={{ height: '200px' }}>
          <View
            style={{
              zIndex: 1000,
              left: 0,
              right: 0,
              top: capsule.bottom + capsule.top - height + 'px'
            }}
            className='fixed '>
            <View className='cu-bar bg-white  shadow solid'>
              <View style={{ flex: 1 }} className='action text-orange margin-right-sm'>
                <Text>在门票页面或者攻略页面分享小程序即可得到奖励</Text>
              </View>
              <Navigator hoverClass='none' url='/pages/member/commission' className='action'>
                <Button className='cu-btn bg-green'>我的返佣</Button>
              </Navigator>
            </View>
            <View className='text-center cu-bar bg-white '>
              <View className='cuIcon-title'>会员列表</View>
            </View>
          </View>
        </View>
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card article padding-top'>
            {list.map((v, index) => (
              <View
                key={v.ID}
                style={{ animationDelay: `${index * 0.1}s` }}
                className='flex bg-white align-center padding-sm solid-bottom animation-slide-left'>
                <View
                  className='cu-avatar lg round margin-lr'
                  style={{ backgroundImage: `url(${fileUrl + v.PhotoId})` }}>
                  {!v.IsMine && <View className='cu-tag badge '>下级推荐</View>}
                </View>
                <View>
                  <View className='text-cut'>
                    名称:<Text className='text-bold'>{v.Name}</Text>
                  </View>
                  <View>注册时间:{v.CreateTime}</View>
                </View>
              </View>
            ))}
          </View>
        )}
        {show2Top && <GoTop />}
        <PageFooter />
      </Block>
    )
  }
}
