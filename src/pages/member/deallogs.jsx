import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Block, Text, View } from '@tarojs/components'
import Taro, { showToast } from '@tarojs/taro'
import { deallogsUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'

export default class DealLogs extends Component {
  constructor(args) {
    super(args)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      Count: 0,
      list: []
    }
  }
  componentDidMount(){
    this.onPullDownRefresh()
    Taro.setNavigationBarTitle({ title: '消费详情' })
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
    request(deallogsUrl, req).then((rsp) => {
     Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: this.state.list.concat(rsp.Data),
          Page: rsp.Page,
          PageCount: rsp.PageCount,
          Count: rsp.Count
        })
      } else {
        showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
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
  render() {
    let { show2Top, list, Count } = this.state
    return (
      <View
        className='index-DealLogs
     '>
        <CustomBar showHome isBack title={`消费详情 (${Count || 0})`} />
        {show2Top && <GoTop />}
        {list && list.length > 0 ? (
          <View className='cu-card margin-top shadow'>
            {list.map((item,index) => (
              <View
                key={item.ID}
                className='cu-item margin-top animation-slide-bottom '
                style={{
                  animationDelay: `${index * 0.1}s`
                }}>
                <View className='cu-bar'>
                  <View className='action'>交易号：{item.OrderNo}</View>
                  <View className='action'>
                    <Text className={`cu-tag round  bg-log${item.LogType}`}>{item.LogTypeTxt}</Text>
                  </View>
                </View>
                <View className='content padding'>
                  <View className='text-gray'>
                    交易金额：{item.Amount}{' '}
                    {item.GiveAmount > 0 && (
                      <Block>
                        +<Text className='cu-tag round sm'>{item.GiveAmount}赠金 </Text>
                      </Block>
                    )}
                  </View>
                  <View className='text-cut padding-top'>时间:{item.CreateTime}</View>
                  <View className=' padding-top'>{item.Remark}</View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Empty />
        )}
        <PageFooter />
      </View>
    )
  }
}
