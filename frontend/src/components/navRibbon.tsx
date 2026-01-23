import LinkButton from "./linkButton"
import OnClickBtn from "./onClickButton"

const NavRibbon = () => {
  return (
    <>
        <div className="nav-ribbon flex justify-between border border-red-800">
            <div className="nav-ribbon-left flex justify-center items-center">
                <div className="nav-ribbon-logo border-red-800 border rounded-xl p-5 flex items-center just h-12 ml-3">
                    <span className="font-bold">SOCIAL-NETWORK LOGO</span>
                </div>
                <div className="nav-ribbon-btns flex">
                    <OnClickBtn heading="home" />
                    <OnClickBtn heading="something" />
                    <OnClickBtn heading="else" />
                </div>
            </div>
            <div className="nav-ribbon-right flex justify-center items-center">
                <div className="ribbon-username border border-red-800 rounded-xl p-5 pb-6 flex items-center just h-12">
                    guest
                </div>
                <LinkButton heading="login" path="/login" />
            </div>
        </div>
    </>
  )
}

export default NavRibbon