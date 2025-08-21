import { dispatchInfo } from '@actions/MemberInfo'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Block, Navigator, Text, View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { withdrawLogUrl, fileUrl } from '@utils/apis'
import { request } from '@utils/request'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo }
)
export default class WithdrawLog extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      //Count: 0,
      list: []
    }
  }
  componentDidMount() {
    if (!this.props.info) {
      this.props.dispatchInfo()
    }
    this.loadPage()
    Taro.setNavigationBarTitle({ title: '提现记录' })

  }
  componentDidShow() {
    // this.resetData()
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
    request(withdrawLogUrl, req).then((rsp) => {
     Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: this.state.list.concat(rsp.Data),
          Page: rsp.Page,
          PageCount: rsp.PageCount
        })
      } else {
        Taro.showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        list: [],
        PageCount: 1
      },
      this.loadPage
    )
  }
  onPullDownRefresh() {
    this.resetData()
    this.props.dispatchInfo()
  }
  onReachBottom() {
    this.loadPage()
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  showImage = (img, e) => {
    e.stopPropagation()
    if (img) {
      let url = fileUrl + img
      Taro.previewImage({
        current: url,
        urls: [url]
      })
    }
  }
  render() {
    let { info } = this.props
    let { show2Top, list } = this.state
    return (
      <Block>
        <CustomBar isBack showHome title='提现记录' />
        <View style={{ height: '100px' }}>
          <View className='cu-bar bg-white shadow solid-bottom'>
            <View className='action'>
              <View className='cuIcon-title text-orange'>
                可用佣金<Text className='price'>{info.CommissionAmount}</Text>
              </View>
            </View>
            <Navigator url='/pages/member/withdraw' hoverClass='none' className='action'>
              去提现
            </Navigator>
          </View>
        </View>
        {show2Top && <GoTop />}
        {list.length > 0 && (
          <View className='cu-list padding-top'>
            {list.map((v, index) => (
              <View
                style={{ animationDelay: index * 0.1 + 's' }}
                className=' animation-slide-bottom solid-bottom margin-top-sm cu-item padding bg-white flex align-center'
                key={v.ID}>
                <View style={{ flex: 1 }}>
                  <View>
                    金额：<Text className='price text-red'>{v.Amount}</Text>,{v.CreateTime}
                  </View>
                  <View>{v.Remark || ''}</View>
                </View>
                {v.ImageId && (
                  <View
                    onClick={this.showImage.bind(this, v.ImageId)}
                    className='margin-lr cu-tag bg-gray radius'>
                    <Text className='cuIcon-pic'></Text>凭证
                  </View>
                )}
                <View>
                  {' '}
                  {v.IsSettle ? (
                    <Text className='text-red'>已到账</Text>
                  ) : (
                    <Text className='text-green'>在途中</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
        {list.length == 0 && <Empty />}
        <PageFooter />
      </Block>
    )
  }
}
