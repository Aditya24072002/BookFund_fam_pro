
import { server } from '@/constatnts/config';
import defaultAvatar from '../../assets/blue-icon-13470.jpg';
export const VisuallyHidden = (props) => {
    return (

        <input {...props} type="file" id='avatar-upload' className='sr-only' />
    )
}

export const Avatar = ({ size = "md", src }) => {

    const sizeMap = {
        sm: "w-10 h-10 text-sm",
        md: "w-14 h-14 text-lg",
        lg: "w-24 h-24 text-xl",
    }
    let imageUrl = defaultAvatar;
    if (src) {
        imageUrl =
            src.startsWith("blob:") || src.startsWith("http://") || src.startsWith("https://")
                ? src
                : `${server}uploads/avatars/${src}`;
    }
    return (
        <div className={`
                rounded-full
                overflow-hidden
                bg-white
                ${sizeMap[size]}
            `}>
            <img src={imageUrl} alt="avatar" className="w-full h-full object-cover bg-none" />
        </div>
    )
}
