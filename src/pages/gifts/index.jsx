import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import {
  View,
  Text,
  Navigator,
  Image,
  Button,
  ScrollView,
  RichText,
  Block
} from '@tarojs/components'
import { request } from '@utils/request'
import { giftListUrl, fileUrl, giftExchangeUrl } from '@utils/apis'
import { connect } from 'react-redux'
import { dispatchInfo } from '@actions/MemberInfo'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo }
)
export default class Gifts extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      Count: 0,
      list: [],
      height:0,
      curGift: null,
      capsule: {
        bottom: 40,
        top: 0
      }
    }
  }
  componentDidMount() {
    this.loadPage()
  
     if (process.env.TARO_ENV != 'h5') {
        const info = Taro.getSystemInfoSync()
       const capsule = Taro.getMenuButtonBoundingClientRect()
       this.setState({ capsule: capsule, height: info.statusBarHeight })
     }
    if (!this.props.info) {
      console.log('meiyou info :>> ')
      this.props.dispatchInfo()
    }
    Taro.setNavigationBarTitle({ title: '积分礼品' })
  }
  loadPage() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit
    }
   Taro.showLoading({ title: '...' })
    request(giftListUrl, req).then((rsp) => {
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
  onPullDownRefresh() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        Count: 0,
        list: [],
        PageCount: 1
      },
      this.loadPage
    )
  }
  onReachBottom() {
    this.loadPage()
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  config = {
    enablePullDownRefresh: true,
    backgroundTextStyle: 'dark'
  }
  showDialog = (item, e) => {
    e.stopPropagation()
    this.setState({ curGift: item })
    console.log('item :>> ', item)
  }
  submit = (item, e) => {
    e.stopPropagation()
    Taro.showLoading({ title: '...' })
    request(giftExchangeUrl + item.ID).then((rsp) => {
     Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({ curGift: null })
        this.props.dispatchInfo()
        Taro.showModal({
          title: '兑换成功',
          content: `兑换码是:${rsp.Data.SerialNo};\n 凭兑换码领取礼品;\n 您也可以在'我的礼品'中查看兑换码`
        })
      } else {
        Taro.showModal({
          title: '错误',
          content: rsp.Msg || '网络异常'
        })
      }
    }).catch(()=>Taro.hideLoading())
  }
  render() {
    let { show2Top,  list, height, capsule, Count, curGift } = this.state
    let { info } = this.props
    let top = capsule.bottom + capsule.top - height
    console.log('top :>> ', top);
    return (
      <Block>
        <CustomBar title={`积分礼品(共${Count}件)`} showHome isBack />
        <View className='cu-bar'>
          <View
            style={{
              zIndex: 1000,
              left: 0,
              right: 0,
              top: top + 'px'
            }}
            className='fixed cu-bar bg-white shadow solid'>
            <View className='action'>
              <Text className='cuIcon-title text-orange'>可用积分</Text>
              <Text className=''>{info && info.Points}</Text>
            </View>
            <View className='action'>
              <Navigator url='/pages/member/giftlog' hoverClass='none'>
                <Text className='text-orange'>我的礼品</Text>
              </Navigator>
            </View>
          </View>
        </View>
        {show2Top && <GoTop />}
        {list.length > 0 ? (
          <View
            style={{ backgroundColor: 'var(--ghostWhite)' }}
            className='cu-list grid col-2 no-border '>
            {list.map((item) => (
              <View key={item.ID} className='cu-item radius'>
                <View className='margin-sm bg-white text-left'>
                  <Image src={fileUrl + item.PhotoId} mode='widthFix' />
                  <View style={{ position: 'relative' }} className='solid-top flex align-center'>
                    <View style={{ flex: 1 }}>
                      <Text className='text-cut padding-lr-sm'> {item.Name}</Text>
                      <View className='text-cut padding-sm flex'>
                        {' '}
                        <Text>所需积分:</Text>{' '}
                        <Text className='text-red'>{item.Amount.toLocaleString()}</Text>
                      </View>
                    </View>
                  </View>
                  <Button
                    style={{ width: '100%', borderRadius: 0 }}
                    onClick={this.showDialog.bind(this, item)}
                    className='cu-btn bg-orange'>
                    {' '}
                    兑换{' '}
                  </Button>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Empty />
        )}
        <View
          onClick={this.showDialog.bind(this, null)}
          className={`cu-modal bottom-modal ${curGift && 'show'}`}>
          {curGift && (
            <View onClick={(e) => e.stopPropagation()} className='cu-dialog text-left'>
              <View className='cu-bar bg-white justify-end'>
                <View className='content'>兑换{curGift.Name}</View>
                <View className='action' onClick={this.showDialog.bind(this, null)}>
                  <View className='cuIcon-close text-red'></View>
                </View>
              </View>
              <View className=' padding'>
                <View className='flex align-center justify-start'>
                  <Image
                    Src={fileUrl + curGift.PhotoId}
                    mode='widthFix'
                    style={{ width: '100px', height: '100px' }}
                  />
                  <View className='text-cut padding-sm flex'>
                    {' '}
                    <Text>所需积分:</Text>{' '}
                    <Text className='text-red'>{curGift.Amount.toLocaleString()}</Text>
                  </View>
                </View>
                <View className='padding'>
                  <Text>兑换的礼品到服务台凭兑换码领取</Text>
                </View>
                <View className='paading-tb'>
                  <ScrollView scrollY style={{ maxHeight: '40vh' }}>
                    <RichText className='paading-tb' nodes={curGift.Content} />
                  </ScrollView>
                </View>
              </View>
              <View className='flex justify-around'>
                <View
                  onClick={this.showDialog.bind(this, null)}
                  style={{ flex: 1 }}
                  className='cu-btn padding-xl line-cyan'>
                  取消
                </View>
                <Button
                  style={{ borderRadius: 0, flex: 1 }}
                  onClick={this.submit.bind(this, curGift)}
                  className='cu-btn padding-xl bg-cyan'>
                  确认兑换
                </Button>
              </View>
            </View>
          )}
        </View>
      </Block>
    )
  }
}
