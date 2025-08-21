import { combineReducers } from 'redux'
import MemberInfo from './MemberInfo'
import TicketCart from './TicketCart'
import SiteInfo from './SiteInfo'

export default combineReducers({
    MemberInfo,
    TicketCart,
    SiteInfo
})