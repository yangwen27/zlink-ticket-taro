import { dispatchQuickBuyClear } from '@actions/TicketCart'
import CustomBar from '@components/CustomBar'
import CartItem from '@components/tickets/cartItem'
import TicketCartPay from '@components/tickets/ticketCartPay'
import { View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'

@connect((state) => state.TicketCart, { dispatchQuickBuyClear })
class QuickBuy extends Component {
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: '立即购买' })
  }
  stopPropagation(e) {
    e.stopPropagation()
  }
  doPayment = (e) => {
    e.stopPropagation()
  }
  render() {
    let { ticketCart } = this.props
    let quickBuy = ticketCart.filter((x) => x.IsQuickBuy == true)
    return (
      <View style={{ height: '100vh' }} className='index'>
        <CustomBar isBack showHome title='购买门票'></CustomBar>
        {quickBuy.length == 0 && <Empty title='购物车空空如也' />}
        {quickBuy.map((v, i) => (
          <CartItem key={v.Index} canDel animation='animation-slide-right' animationDelay={i} item={v} />
        ))}
        <TicketCartPay isQuick />
      </View>
    )
  }
}
export default QuickBuy
