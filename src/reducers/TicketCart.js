import { ADD_TICKET, DELETE_TICKET, CLEAR_CART, ADD_QUICK_BUY_TICKET, DELETE_QUICK_BUY_TICKET } from '@constants/TicketCart.js'
import { clearStorageSync, getStorageSync, removeStorageSync, setStorageSync } from '@tarojs/taro'
import { act } from 'react'

const Initial_state = {
  ticketCart: getStorageSync('ticketCart') || [],
  quickBuy: null,
}
export default function TicketCart (state = Initial_state, action) {
  switch (action.type) {
    case ADD_TICKET:
      let items = state.ticketCart
      console.log('action.payload :>> ', action.payload.Index)
      if (action.payload.BuyCount > 0) {
        if (action.payload.BuyCount == 1) {
          items.push({ ...action.payload, Index: `${new Date().getTime()}_${1}` })
        } else {
          for (let i = 0; i < action.payload.BuyCount; i++) {
            items.push({ ...action.payload, Index: `${new Date().getTime()}_${i}` })
          }
        }
      }
      return {
        ...state,
        ticketCart: [...items]
      }

    case DELETE_TICKET:
      console.log('action.payload :>> ', action.payload.Index)
      let items2 = state.ticketCart.filter(x => x.Index != action.payload)
      setStorageSync('ticketCart', items2)
      return {
        ...state,
        ticketCart: items2
      }
    case CLEAR_CART:
      removeStorageSync('ticketCart')
      return {
        ...state,
        ticketCart: []
      }
    case ADD_QUICK_BUY_TICKET:
      let items3 = state.ticketCart.filter((x) => x.IsQuickBuy == false)
      console.log('action.payload :>> ', action.payload.Index)
      if (action.payload.BuyCount > 0) {
        if (action.payload.BuyCount == 1) {
          items3.push({ ...action.payload, Index: `${new Date().getTime()}_${1}` })
        } else {
          for (let i = 0; i < action.payload.BuyCount; i++) {
            // items3.push(action.payload)
            items3.push({ ...action.payload, Index: `${new Date().getTime()}_${i}` })
          }
        }
      }
      return {
        ...state,
        ticketCart: [...items3]
      }
    // return {
    //     ...state,
    //     quickBuy:action.payload
    // }
    case DELETE_QUICK_BUY_TICKET:
      let items4 = state.ticketCart.filter(x => !x.IsQuickBuy)
      setStorageSync('ticketCart', items4)
      return {
        ...state,
        ticketCart: items4
      }
    // return {
    //     ...state,
    //     quickBuy:null
    // }
    default: return state
  }
}