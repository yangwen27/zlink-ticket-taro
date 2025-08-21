import { dispatchQuickBuyClear } from '@actions/TicketCart'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import PageFooter from '@components/pageFooter'
import CartItem from '@components/tickets/cartItem'
import TicketCartPay from '@components/tickets/ticketCartPay'
import { View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'

@connect((state) => state.TicketCart, { dispatchQuickBuyClear })
class CheckOut extends Component {
  constructor(props) {
    super(props)
    this.state = {
    }
  }
  componentDidMount(){
    Taro.setNavigationBarTitle({ title: '购物车' })

  }
  stopPropagation(e) {
    e.stopPropagation()
  }
  
  render() {
    let { ticketCart } = this.props
    let amount = 0
    let quickBuy = ticketCart.filter((x) => x.IsQuickBuy == false)
    quickBuy.forEach((v) => (amount += v.Price))
    return (
      <View style={{ height: '100vh' }} className='index'>
        <CustomBar isBack showHome title={`购买门票(${ticketCart.length}张)`}></CustomBar>
        {quickBuy.length == 0 && <Empty title='购物车空空如也' />}
        {quickBuy.map((v, i) => (
          <CartItem key={v.Index} canDel animation='animation-slide-right' animationDelay={i} item={v} />
        ))}
        <TicketCartPay />
        <PageFooter />
      </View>
    )
  }
}
export default  CheckOut 
